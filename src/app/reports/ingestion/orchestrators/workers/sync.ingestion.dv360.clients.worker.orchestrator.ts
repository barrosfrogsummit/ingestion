import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { CronSchedule } from 'src/app/config/cron/cron.schedule'
import BaseIngestionClientsWorker from '../../workers/clients/base.ingestion.clients.worker'
import { Dv360ClientIngestionWorkerToken } from '../../ingestion.token'

@Injectable()
export default class SyncIngestionDv360ClientsWorkerOrchestrator
  implements OnModuleInit
{
  private readonly logger = new Logger(
    SyncIngestionDv360ClientsWorkerOrchestrator.name,
  )

  constructor(
    @Inject(Dv360ClientIngestionWorkerToken)
    private readonly dv360ClientIngestionWorker: BaseIngestionClientsWorker,
  ) {}

  async onModuleInit() {
    const isDebug = false // Set to true to enable debug run on startup
    this.logger.log('SyncIngestionDv360ClientsWorkerOrchestrator initialized')
    if (isDebug) {
      setTimeout(async () => {
        await this.run()
      }, 10_000)
    }
  }

  @Cron(CronSchedule.SYNC_INGESTION_DV360_CLIENTS.expression, { name: CronSchedule.SYNC_INGESTION_DV360_CLIENTS.name })
  async run(): Promise<void> {
    const startTime = Date.now()
    this.logger.log('SyncIngestionDv360ClientsWorkerOrchestrator start')

    try {
      await this.dv360ClientIngestionWorker.syncClients()
      this.logger.log(
        `SyncIngestionDv360ClientsWorkerOrchestrator END  (Duration: ${((Date.now() - startTime) / 1000).toFixed(2)}s)`,
      )
    } catch (error) {
      this.logger.error(
        `SyncIngestionDv360ClientsWorkerOrchestrator FAILED  (Duration: ${((Date.now() - startTime) / 1000).toFixed(2)}s)`,
        error.stack,
      )
      throw error
    }
  }
}