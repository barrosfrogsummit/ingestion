import { Logger } from '@nestjs/common'
import IngestionClientCampaign from '../../domain/entities/Ingestion.client.campaign.entity'

export default abstract class BaseIngestionClientCampaignDataWorker {
  protected readonly logger: Logger

  constructor() {
    this.logger = new Logger(this.constructor.name)
  }

  abstract syncCampaignData(campaign: IngestionClientCampaign): Promise<void>
}
