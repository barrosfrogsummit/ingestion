import { Logger } from '@nestjs/common'
import IngestionClient from '../../domain/entities/Ingestion.client.entity'

export default abstract class BaseIngestionClientCampaignsWorker {
  protected readonly logger: Logger

  constructor() {
    this.logger = new Logger(this.constructor.name)
  }

  abstract syncCampaigns(client: IngestionClient): Promise<void>
}
