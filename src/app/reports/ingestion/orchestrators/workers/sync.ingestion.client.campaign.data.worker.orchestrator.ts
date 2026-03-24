import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { CronSchedule } from 'src/app/config/cron/cron.schedule'
import { SqsService } from '@ssut/nestjs-sqs'

import { IngestionClientCampaignRepositoryToken } from '../../ingestion.token'

import IIngestionClientCampaignRepository from '../../domain/interfaces/repository/ingestion.client.campaign.repository.interface'
import IngestionClientCampaign from '../../domain/entities/Ingestion.client.campaign.entity'
import { SqsQueueName } from 'src/app/config/sqs/sqs.queue.enum'

@Injectable()
export default class SyncIngestionClientCampaignDataWorkerOrchestrator implements OnModuleInit {
  private readonly logger = new Logger(
    SyncIngestionClientCampaignDataWorkerOrchestrator.name,
  )

  constructor(
    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly ingestionClientCampaignRepository: IIngestionClientCampaignRepository,

    private readonly sqsService: SqsService,
  ) {}

  async onModuleInit() {
    const isDebug = false// Set to true to enable debug run on startup
    this.logger.log('SyncIngestionClientCampaignDataWorkerOrchestrator initialized')
    if (isDebug) {
      setTimeout(async () => {
        await this.run()
      }, 10_000)
    }
  }

  @Cron(CronSchedule.SYNC_INGESTION_CAMPAIGN_DATA.expression, { name: CronSchedule.SYNC_INGESTION_CAMPAIGN_DATA.name })
  async run(): Promise<void> {
    const startTime = Date.now()
    this.logger.log(
      '=== SyncIngestionClientCampaignDataWorkerOrchestrator START ===',
    )

    let campaigns: IngestionClientCampaign[]

    try {
      campaigns = await this.getAllCampaigns()
      this.logger.log(`Found ${campaigns.length} campaign(s) to sync.`)
    } catch (error) {
      this.logError('Failed to fetch campaigns', error)
      this.logDuration(startTime, 'FAILED')
      return
    }

    for (const campaign of campaigns) {
      const prefix = this.buildCampaignPrefix(campaign)

      try {
        await this.syncCampaignData(campaign)
      } catch (error) {
        this.logError(
          `${prefix} Error while queueing campaign data sync`,
          error,
        )
      }
    }

    this.logger.log(
      '=== SyncIngestionClientCampaignDataWorkerOrchestrator END ===',
    )
    this.logDuration(startTime, 'END')
  }

  private async getAllCampaigns(): Promise<IngestionClientCampaign[]> {
    this.logger.log('Fetching all campaigns with months to sync...')

    try {
      const campaigns = await this.ingestionClientCampaignRepository.find({
        relations: ['client', 'client.platform', 'months'],
      })

      this.logger.log(
        `${campaigns.length} campaign(s) found (with relations loaded).`,
      )

      const campaignsWithMonths = campaigns.filter(
        (campaign) => (campaign.months?.length ?? 0) > 0,
      )

      this.logger.log(
        `${campaignsWithMonths.length} campaign(s) have at least one registered month.`,
      )

      return campaignsWithMonths
    } catch (error) {
      this.logError('Failed to fetch campaigns', error)
      return []
    }
  }

  private async syncCampaignData(
    campaign: IngestionClientCampaign,
  ): Promise<void> {
    const prefix = this.buildCampaignPrefix(campaign)

    this.logger.log(`${prefix} Queueing campaign for data sync in SQS...`)

    await this.sqsService.send(
      SqsQueueName.INGESTION_MONTH_DATA,
      {
        id: String(campaign.id),
        body: {
          campaignId: campaign.id,
        },
      },
    )
  }

  // Helpers

  private buildCampaignPrefix(campaign: IngestionClientCampaign): string {
    return `[Campaign ${campaign.externalId ?? 'UNKNOWN'} (ID: ${campaign.id})]`
  }

  private logError(message: string, error: unknown): void {
    if (error instanceof Error) {
      this.logger.error(`${message}: ${error.message}`, error.stack)
    } else {
      this.logger.error(`${message}: ${String(error)}`)
    }
  }

  private logDuration(startTime: number, label: string): void {
    const durationSeconds = ((Date.now() - startTime) / 1000).toFixed(2)
    this.logger.log(
      `SyncIngestionClientCampaignDataWorkerOrchestrator ${label} (Duration: ${durationSeconds}s)`,
    )
  }
}
