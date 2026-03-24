import PartialClass from 'src/domain/base/partial'
import IngestionCampaignMonth from '../../../domain/entities/ingestion.campaign.month.entity'

export default class FindIngestionCampaignMonthUseCaseOutput extends PartialClass {
  total: number
  page: number
  itemsPerPage: number
  pages: number
  items: IngestionCampaignMonth[]
}
