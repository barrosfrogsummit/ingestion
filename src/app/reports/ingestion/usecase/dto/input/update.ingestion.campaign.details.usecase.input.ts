import PartialClass from 'src/domain/base/partial'

export default class UpdateIngestionCampaignDetailsUseCaseInput extends PartialClass {
  campaignId: string
  objectiveId: number
  verticalId: number
  mediaPercentage: number
}

