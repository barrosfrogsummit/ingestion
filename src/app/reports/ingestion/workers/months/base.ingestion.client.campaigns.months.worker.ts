import { Logger } from '@nestjs/common'
import IngestionClientCampaign from '../../domain/entities/Ingestion.client.campaign.entity'

export default abstract class BaseIngestionClientCampaignMonthsWorker {
  protected readonly logger: Logger

  constructor() {
    this.logger = new Logger(this.constructor.name)
  }

  abstract syncCampaignsMonths(campaign: IngestionClientCampaign): Promise<void>
}
