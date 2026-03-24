import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { CronSchedule } from 'src/app/config/cron/cron.schedule'
import BaseIngestionClientsWorker from '../../workers/clients/base.ingestion.clients.worker'
import { MetaClientIngestionWorkerToken } from '../../ingestion.token'

@Injectable()
export default class SyncIngestionMetaClientsWorkerOrchestrator
  implements OnModuleInit
{
  private readonly logger = new Logger(
    SyncIngestionMetaClientsWorkerOrchestrator.name,
  )

  constructor(
    @Inject(MetaClientIngestionWorkerToken)
    private readonly metaClientIngestionWorker: BaseIngestionClientsWorker,
  ) {}

  async onModuleInit() {
    const isDebug = false// Set to true to enable debug run on startup
    this.logger.log('SyncIngestionMetaClientsWorkerOrchestrator initialized')
    if (isDebug) {
      setTimeout(async () => {
        await this.run()
      }, 10_000)
    }
  }

  @Cron(CronSchedule.SYNC_INGESTION_META_CLIENTS.expression, { name: CronSchedule.SYNC_INGESTION_META_CLIENTS.name })
  async run(): Promise<void> {
    const startTime = Date.now()
    this.logger.log('SyncIngestionMetaClientsWorkerOrchestrator start')

    try {
      await this.metaClientIngestionWorker.syncClients()
      this.logger.log(
        `SyncIngestionMetaClientsWorkerOrchestrator END  (Duration: ${((Date.now() - startTime) / 1000).toFixed(2)}s)`,
      )
    } catch (error) {
      this.logger.error(
        `SyncIngestionMetaClientsWorkerOrchestrator FAILED  (Duration: ${((Date.now() - startTime) / 1000).toFixed(2)}s)`,
        error.stack,
      )
      throw error
    }
  }
}
