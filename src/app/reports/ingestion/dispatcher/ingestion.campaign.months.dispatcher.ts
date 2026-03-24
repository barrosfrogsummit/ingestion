import { Inject, Logger } from '@nestjs/common'
import { SqsMessageHandler } from '@ssut/nestjs-sqs'
import {
  Dv360IngestionClientCampaignMonthsWorkerToken,
  IngestionClientCampaignRepositoryToken,
  MetaIngestionClientCampaignMonthsWorkerToken,
} from '../ingestion.token'
import { Message } from '@aws-sdk/client-sqs'
import { PlatformEnum } from 'src/domain/enums/platforms.enum'
import IIngestionClientCampaignRepository from '../domain/interfaces/repository/ingestion.client.campaign.repository.interface'
import IngestionClientCampaign from '../domain/entities/Ingestion.client.campaign.entity'
import BaseIngestionClientCampaignMonthsWorker from '../workers/months/base.ingestion.client.campaigns.months.worker'
import { SqsQueueName } from 'src/app/config/sqs/sqs.queue.enum'

export default class IngestionCampaignMonthsDispatcher {
  protected readonly logger: Logger

  constructor(
    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly ingestionClientCampaignRepository: IIngestionClientCampaignRepository,

    @Inject(MetaIngestionClientCampaignMonthsWorkerToken)
    private readonly metaIngestionClientCampaignMonthsWorker: BaseIngestionClientCampaignMonthsWorker,

    @Inject(Dv360IngestionClientCampaignMonthsWorkerToken)
    private readonly dv360IngestionClientCampaignMonthsWorker: BaseIngestionClientCampaignMonthsWorker,
  ) {
    this.logger = new Logger(this.constructor.name)
  }

  onModuleInit() {
    this.logger.debug('IngestionMonthDataDispatcher initialized')
    const isDebug = false

    if (isDebug) {
      setTimeout(async () => {
        await this.handleIngestionCampaignMessage({
          Body: JSON.stringify({
            campaignId: 31187,
          }),
        } as Message)
      }, 5_000)
    }
  }

  @SqsMessageHandler(SqsQueueName.INGESTION_CAMPAIGN_MONTH, false)
  async handleIngestionCampaignMessage(message: Message): Promise<void> {
    this.logger.log('Received SQS message for ingestion campaign processing')

    if (!message.Body) {
      this.logger.warn('Received empty SQS body')
      return
    }

    try {
      const body = JSON.parse(message.Body)

      const campaign = await this.ingestionClientCampaignRepository.findOne({
        where: { id: body.campaignId },
        relations: ['client', 'client.platform'],
      })

      if (!campaign) {
        this.logger.warn(`Campaign not found for id=${body.campaignId}`)
        return
      }

      await this.processCampaign(campaign)
    } catch (error) {
      this.logger.error(
        'Error while processing SQS ingestion campaign month message',
        error as Error,
      )
      throw error
    }
  }

  async processCampaign(campaign: IngestionClientCampaign): Promise<void> {
    this.logger.log(
      `Processing campaign: ${campaign.name} (ID: ${campaign.id})`,
    )

    switch (campaign.client.platform.id) {
      case PlatformEnum.META:
        return this.metaIngestionClientCampaignMonthsWorker.syncCampaignsMonths(
          campaign,
        )
      case PlatformEnum.DV360:
        this.logger.warn(
          `DV360 campaign month processing is currently disabled for campaign ID ${campaign.id}`,
        )
        break
        // return this.dv360IngestionClientCampaignMonthsWorker.syncCampaignsMonths(
        //   campaign,
        // )
      default:
        this.logger.warn(
          `No ingestion worker found for platform ID ${campaign.client.platform.id} while processing client ID ${campaign.client.platform.id}`,
        )
        break
    }
  }
}
