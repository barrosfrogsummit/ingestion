import { Inject, Injectable, Logger } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { CronSchedule } from 'src/app/config/cron/cron.schedule'
import IngestionClient from '../../domain/entities/Ingestion.client.entity'
import { IngestionClientRepositoryToken } from '../../ingestion.token'
import IIngestionClientRepository from '../../domain/interfaces/repository/ingestion.client.repository.interface'
import { SqsService } from '@ssut/nestjs-sqs'
import { SqsQueueName } from 'src/app/config/sqs/sqs.queue.enum'


@Injectable()
export default class SyncIngestionClientCampaignsWorkerOrchestrator {
  private readonly logger = new Logger(
    SyncIngestionClientCampaignsWorkerOrchestrator.name,
  )

  constructor(
    @Inject(IngestionClientRepositoryToken)
    private readonly ingestionClientRepository: IIngestionClientRepository,
    private readonly sqsService: SqsService,
  ) {}

  async onModuleInit() {
    const isDebug = false // Set to true to enable debug run on startup
    this.logger.log(
      'SyncIngestionClientCampaignsWorkerOrchestrator initialized',
    )
    if (isDebug) {
      setTimeout(async () => {
        this.run()
      }, 5_000)
    }
  }

  @Cron(CronSchedule.SYNC_INGESTION_CLIENT_CAMPAIGNS.expression, { name: CronSchedule.SYNC_INGESTION_CLIENT_CAMPAIGNS.name })
  async run(): Promise<void> {
    const startTime = Date.now()
    this.logger.log(`=== ${CronSchedule.SYNC_INGESTION_CLIENT_CAMPAIGNS.name} START ===`)

    let allClients: IngestionClient[]

    try {
      allClients = await this.ingestionClientRepository.findAll()
      this.logger.log(`${allClients.length} clients found`)
    } catch (error) {
      this.logError('Failed to fetch clients', error)
      this.logger.log(`=== ${CronSchedule.SYNC_INGESTION_CLIENT_CAMPAIGNS.name} END (FAILED ON FETCH) ===`)
      return
    }

    if (!allClients.length) {
      this.logger.log('No clients to enqueue for campaign sync. Finishing.')
      this.logger.log(`=== ${CronSchedule.SYNC_INGESTION_CLIENT_CAMPAIGNS.name} END ===`)
      return
    }

    this.logger.log('Starting client enqueue process for campaign sync')

    for (const client of allClients) {
      try {
        await this.enqueueClientForCampaignSync(client)
      } catch (error) {
        this.logError(
          `Error enqueueing client ${client.clientName} (${client.externalId}) for campaign sync`,
          error,
        )
      }
    }

    const durationSeconds = ((Date.now() - startTime) / 1000).toFixed(2)
    this.logger.log(
      `=== ${CronSchedule.SYNC_INGESTION_CLIENT_CAMPAIGNS.name} END (Duration: ${durationSeconds}s) ===`,
    )
  }

  private async enqueueClientForCampaignSync(
    client: IngestionClient,
  ): Promise<void> {
    await this.sqsService.send(SqsQueueName.INGESTION_CAMPAIGN, {
      id: client.id.toString(),
      body: { clientId: client.id },
    })

    this.logger.log(
      `Enqueued client ${client.clientName} (${client.externalId}) for campaign sync in ${SqsQueueName.INGESTION_CAMPAIGN} queue`,
    )
  }

  private logError(message: string, error: unknown): void {
    if (error instanceof Error) {
      this.logger.error(`${message}: ${error.message}`, error.stack)
      return
    }

    this.logger.error(`${message}: ${JSON.stringify(error)}`)
  }
}
