import { Inject, Logger } from '@nestjs/common'
import { SqsMessageHandler } from '@ssut/nestjs-sqs'
import { IPlatformRepository } from 'src/app/reports/platform/domain/interfaces/repositories/platform.repository.interface'
import { PlatformRepositoryToken } from 'src/app/reports/platform/platform.tokens'
import {
  IngestionClientRepositoryToken,
  MetaClientIngestionWorkerToken,
  MetaIngestionClientCampaignsWorkerToken,
  Dv360IngestionClientCampaignsWorkerToken,
} from '../ingestion.token'
import BaseIngestionClientsWorker from '../workers/clients/base.ingestion.clients.worker'
import { Message } from '@aws-sdk/client-sqs'
import IIngestionClientRepository from '../domain/interfaces/repository/ingestion.client.repository.interface'
import IngestionClient from '../domain/entities/Ingestion.client.entity'
import { PlatformEnum } from 'src/domain/enums/platforms.enum'
import BaseIngestionClientCampaignsWorker from '../workers/campaign/base.ingestion.client.campaigns.worker'
import { SqsQueueName } from 'src/app/config/sqs/sqs.queue.enum'

export default class IngestionClientCampaignsDispatcher {
  protected readonly logger: Logger

  constructor(
    @Inject(PlatformRepositoryToken)
    private readonly platformRepository: IPlatformRepository,

    @Inject(IngestionClientRepositoryToken)
    private readonly ingestionClientRepository: IIngestionClientRepository,

    @Inject(MetaClientIngestionWorkerToken)
    private readonly metaClientIngestionWorker: BaseIngestionClientsWorker,

    @Inject(MetaIngestionClientCampaignsWorkerToken)
    private readonly metaIngestionClientCampaignsWorker: BaseIngestionClientCampaignsWorker,

    @Inject(Dv360IngestionClientCampaignsWorkerToken)
    private readonly dv360IngestionClientCampaignsWorker: BaseIngestionClientCampaignsWorker,
  ) {
    this.logger = new Logger(this.constructor.name)
  }

  @SqsMessageHandler(SqsQueueName.INGESTION_CAMPAIGN, false)
  async handleIngestionCampaignMessage(
    message: Message,
  ): Promise<void> {
    this.logger.log('Received SQS message for ingestion campaign processing')
    this.logger.log(`Message Body: ${message.Body}`)

    if (!message.Body) {
      this.logger.warn('Received empty SQS body')
      return
    }

    try {
      const body = JSON.parse(message.Body)

      const client = await this.ingestionClientRepository.findOne({
        where: { id: body.clientId },
        relations: ['platform'],
      })

      if (!client) {
        this.logger.error(
          `Ingestion client with ID ${body.clientId} not found for campaign ingestion`,
        )
        throw new Error(
          `Ingestion client with ID ${body.clientId} not found for campaign ingestion`,
        )
      }

      this.logger.log(`Processing ingestion for client ID ${body.clientId}`)

      await this.processClient(client)
    } catch (error) {
      const body = JSON.parse(message.Body || '{}')
      this.logger.error(
        `Error while processing SQS ingestion campaign message | MessageId: ${message.MessageId} | clientId: ${body.clientId} | Body: ${message.Body}`,
        (error as Error).stack,
      )
      throw error
    }
  }

  private async processClient(client: IngestionClient): Promise<void> {
    this.logger.log(
      `Dispatching ingestion for client ID ${client.id} on platform ID ${client.platform.id}`,
    )

    switch (client.platform.id) {
      case PlatformEnum.META:
        return await this.metaIngestionClientCampaignsWorker.syncCampaigns(client)

      case PlatformEnum.DV360:
        return await this.dv360IngestionClientCampaignsWorker.syncCampaigns(client)

      default:
        this.logger.warn(
          `No ingestion worker found for platform ID ${client.platform.id} while processing client ID ${client.id}`,
        )
        break
    }

    return Promise.resolve()
  }
}
