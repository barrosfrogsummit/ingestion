import PartialClass from 'src/domain/base/partial'
import FindIngestionCampaignMonthUseCaseInputDto from '../../../external/dto/find.ingestion.campaign.month.input.dto'

export default class FindIngestionCampaignMonthUseCaseInput extends FindIngestionCampaignMonthUseCaseInputDto {
  clientId: number
  campaignId: number
}
