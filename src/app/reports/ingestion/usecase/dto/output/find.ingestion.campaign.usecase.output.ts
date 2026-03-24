import PartialClass from 'src/domain/base/partial'
import IngestionClientCampaign from '../../../domain/entities/Ingestion.client.campaign.entity'

class IngestionClientCampaignList extends IngestionClientCampaign {
  hasSyncMonth = false
}

export default class FindIngestionCampaignUseCaseOutput extends PartialClass {
  total: number
  page: number
  itemsPerPage: number
  pages: number
  items: IngestionClientCampaignList[]
}
