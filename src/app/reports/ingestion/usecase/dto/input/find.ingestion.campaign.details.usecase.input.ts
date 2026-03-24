import PartialClass from 'src/domain/base/partial'

export default class FindIngestionCampaignDetailsUseCaseInput extends PartialClass {
  clientId: number
  campaignId: string
}
