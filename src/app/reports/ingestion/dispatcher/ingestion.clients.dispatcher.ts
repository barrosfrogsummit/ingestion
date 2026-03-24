import { Inject, Logger } from '@nestjs/common'
import { SqsMessageHandler } from '@ssut/nestjs-sqs'
import Advertiser from 'src/app/domain/interfaces/dtos/advertiser'
import { IPlatformRepository } from 'src/app/reports/platform/domain/interfaces/repositories/platform.repository.interface'
import { PlatformRepositoryToken } from 'src/app/reports/platform/platform.tokens'
import { Platform } from 'src/domain/entities/platform.entity'
import {
  Dv360ClientIngestionWorkerToken,
  MetaClientIngestionWorkerToken,
} from '../ingestion.token'
import BaseIngestionClientsWorker from '../workers/clients/base.ingestion.clients.worker'
import { PlatformEnum } from 'src/domain/enums/platforms.enum'
import { Message } from '@aws-sdk/client-sqs'
import { SqsQueueName } from 'src/app/config/sqs/sqs.queue.enum'

export default class IngestionClientsDispatcher {
  protected readonly logger: Logger

  constructor(
    @Inject(PlatformRepositoryToken)
    private readonly platformRepository: IPlatformRepository,

    @Inject(MetaClientIngestionWorkerToken)
    private readonly metaClientIngestionWorker: BaseIngestionClientsWorker,

    @Inject(Dv360ClientIngestionWorkerToken)
    private readonly dv360ClientIngestionWorker: BaseIngestionClientsWorker,
  ) {
    this.logger = new Logger(this.constructor.name)
  }

  @SqsMessageHandler(SqsQueueName.INGESTION_CLIENT, false)
  async handleIngestionClientMessage(message: Message): Promise<void> {
    this.logger.log('Received SQS message for ingestion client processing')

    if (!message.Body) {
      this.logger.warn('Received empty SQS body')
      return
    }

    try {
      const body = JSON.parse(message.Body)

      const advertiser = new Advertiser({
        id: body.externalId,
        name: body.clientName,
      })

      const platform = await this.platformRepository.findOne({
        id: body.platformId,
      })

      if (!platform) {
        this.logger.error(
          `Platform with ID ${body.platformId} not found for advertiser ${advertiser.id}`,
        )
        throw new Error(
          `Platform with ID ${body.platformId} not found for advertiser ${advertiser.id}`,
        )
      }

      await this.processClient(advertiser, platform)
    } catch (error) {
      this.logger.error(
        'Failed to process SQS ingestion client message',
        error as Error,
      )
      throw error
    }
  }

  private async processClient(
    advertiser: Advertiser,
    platform: Platform,
  ): Promise<void> {
    this.logger.log(
      `Processing advertiser ${advertiser.id} for platform ${platform.name}`,
    )

    switch (platform.id) {
      case PlatformEnum.META:
        return this.metaClientIngestionWorker.processClient(
          advertiser,
          platform,
        )

      case PlatformEnum.DV360:
        return this.dv360ClientIngestionWorker.processClient(
          advertiser,
          platform,
        )

      default:
        this.logger.warn(
          `No ingestion client worker for platform ID ${platform.id}, advertiser ${advertiser.id}`,
        )
        break
    }

    return Promise.resolve()
  }
}
