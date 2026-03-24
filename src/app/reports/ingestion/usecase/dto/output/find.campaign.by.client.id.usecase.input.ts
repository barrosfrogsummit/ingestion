import IngestionClientCampaign from '../../../domain/entities/Ingestion.client.campaign.entity'
import IngestionClient from '../../../domain/entities/Ingestion.client.entity'

export default class FindCampaignByClientIdUseCaseOutput {
  client: IngestionClient
  campaigns: IngestionClientCampaign[]
}
