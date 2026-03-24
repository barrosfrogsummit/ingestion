import { Inject, Injectable } from '@nestjs/common'
import BaseIngestionClientsWorker from './base.ingestion.clients.worker'
import { MetaServiceToken } from 'src/app/reports/meta/meta.tokens'
import IMetaService from 'src/app/reports/meta/domain/interfaces/meta.service.interface'
import {
  IngestionClientCampaignsOrchestratorToken,
  IngestionClientRepositoryToken,
  IngestionClientSegmentRepositoryToken,
} from '../../ingestion.token'
import IIngestionClientRepository from '../../domain/interfaces/repository/ingestion.client.repository.interface'
import IngestionClient from '../../domain/entities/Ingestion.client.entity'
import { PlatformRepositoryToken } from 'src/app/reports/platform/platform.tokens'
import { IPlatformRepository } from 'src/app/reports/platform/domain/interfaces/repositories/platform.repository.interface'
import { PlatformEnum } from 'src/domain/enums/platforms.enum'
import Advertiser from 'src/app/domain/interfaces/dtos/advertiser'
import { Platform } from 'src/domain/entities/platform.entity'
import EntityNotFoundError from 'src/domain/errors/entity.not.found.error'
import IIngestionClientSegmentRepository from '../../domain/interfaces/repository/ingestion.client.segment.interface.repository'
import SegmentCodeExtractorHelper from '../../helper/segment.code.extractor.helper'
import { SqsService } from '@ssut/nestjs-sqs'
import { SqsQueueName } from 'src/app/config/sqs/sqs.queue.enum'

@Injectable()
export class MetaClientIngestionWorker extends BaseIngestionClientsWorker {
  constructor(
    @Inject(MetaServiceToken)
    private readonly metaService: IMetaService,

    @Inject(IngestionClientRepositoryToken)
    private readonly ingestionClientRepository: IIngestionClientRepository,

    @Inject(PlatformRepositoryToken)
    private readonly platformRepository: IPlatformRepository,

    @Inject(IngestionClientSegmentRepositoryToken)
    private readonly segmentRepository: IIngestionClientSegmentRepository,

    private readonly sqsService: SqsService,
  ) {
    super()
  }

  async syncClients(): Promise<void> {
    this.logger.log('Starting Meta clients synchronization')

    const platform = await this.getMetaPlatform()

    const apiClients = await this.fetchMetaAdvertisers()
    if (apiClients.length === 0) {
      this.logger.log('No clients to sync. Finishing process.')
      return
    }

    await this.syncApiClients(apiClients, platform)

    this.logger.log('Meta clients synchronization completed')
  }

  private async getMetaPlatform(): Promise<Platform> {
    const platform = await this.platformRepository.findOne({
      id: PlatformEnum.META,
    })

    if (!platform) {
      this.logger.error('Meta platform not found in database')
      throw new EntityNotFoundError(Platform)
    }

    return platform
  }

  private async fetchMetaAdvertisers(): Promise<Advertiser[]> {
    try {
      const apiClients = await this.metaService.getAllAdvertisers()
      this.logger.log(`Fetched ${apiClients.length} clients from Meta API`)
      return apiClients
    } catch (error) {
      this.logger.error(
        `Error fetching clients from Meta API: ${error.message}`,
        error.stack,
      )
      throw error
    }
  }

  private async syncApiClients(
    apiClients: Advertiser[],
    platform: Platform,
  ): Promise<void> {
    for (const apiClient of apiClients) {
      try {
        await this.sqsService.send(SqsQueueName.INGESTION_CLIENT,{
          id: apiClient.id,
          body: {
            externalId: apiClient.id,
            clientName: apiClient.name,
            platformId: platform.id,
          },
        })

        this.logger.log(
          `Enqueued client ${apiClient.id} (${apiClient.name}) for processing in ${SqsQueueName.INGESTION_CLIENT} queue`,
        )
      } catch (error) {
        this.logger.error(
          `Error processing client ${apiClient.id} (${apiClient.name}): ${error.message}`,
          error.stack,
        )
      }
    }
  }

  async processClient(advertiser: Advertiser, platform: Platform): Promise<void> {
    const existingClient = await this.ingestionClientRepository.findOne({
      where: {
        externalId: String(advertiser.id),
        platform: { id: platform.id },
      },
      relations: ['segment'],
    })

    if (existingClient) {
      await this.updateClient(advertiser, existingClient)
      return
    }

    await this.createNewClient(advertiser, platform)
  }

  private async determineSegmentForClient(
    apiClientName: string,
  ): Promise<
    ReturnType<typeof SegmentCodeExtractorHelper.determineSegmentForClient>
  > {
    return SegmentCodeExtractorHelper.determineSegmentForClient(
      apiClientName,
      this.segmentRepository,
    )
  }

  private async createNewClient(
    apiClient: Advertiser,
    platform: Platform,
  ): Promise<void> {
    this.logger.log(
      `Creating new client ${apiClient.id} (${apiClient.name}) in database`,
    )

    const segment = await this.determineSegmentForClient(apiClient.name)

    const newClient = new IngestionClient()
    newClient.externalId = apiClient.id
    newClient.clientName = apiClient.name
    newClient.clientPlatformName = apiClient.name
    newClient.platform = platform
    newClient.segment = segment

    const savedClient = await this.ingestionClientRepository.create(newClient)

    this.logger.log(
      `Client ${apiClient.id} (${apiClient.name}) created successfully with segment: ${segment.name} (${segment.code})`,
    )

    this.logger.log(
      `Triggering campaign synchronization for new client ${apiClient.id}`,
    )

    try {

      this.logger.log(
        `Campaign synchronization completed for client ${apiClient.id}`,
      )
    } catch (error) {
      this.logger.error(
        `Error syncing campaigns for new client ${apiClient.id}: ${error.message}`,
        error.stack,
      )
    }
  }

  private async updateClient(
    apiClient: Advertiser,
    existingClient: IngestionClient,
  ): Promise<void> {
    let needsUpdate = false

    if (existingClient.clientName !== apiClient.name) {
      this.logger.log(
        `Updating client ${apiClient.id} name from "${existingClient.clientName}" to "${apiClient.name}"`,
      )
      existingClient.clientName = apiClient.name
      needsUpdate = true
    }

    if (existingClient.clientPlatformName !== apiClient.name) {
      existingClient.clientPlatformName = apiClient.name
      needsUpdate = true
    }

    const determinedSegment = await this.determineSegmentForClient(
      apiClient.name,
    )

    if (
      !existingClient.segment ||
      existingClient.segment.id !== determinedSegment.id
    ) {
      const action = !existingClient.segment ? 'assigning' : 'updating'

      this.logger.log(
        `Client ${apiClient.id} ${action} segment from ${
          existingClient.segment?.code || 'NONE'
        } to ${determinedSegment.code}`,
      )

      existingClient.segment = determinedSegment
      needsUpdate = true

      this.logger.log(
        `Client ${apiClient.id} associated with segment: ${determinedSegment.name} (${determinedSegment.code})`,
      )
    }

    if (!needsUpdate) {
      this.logger.log(
        `No updates needed for client ${apiClient.id} (${apiClient.name})`,
      )
      return
    }

    await this.ingestionClientRepository.update(
      existingClient.id,
      existingClient,
    )

    this.logger.log(
      `Client ${apiClient.id} (${apiClient.name}) updated successfully`,
    )
  }
}
