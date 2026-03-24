import FindIngestionCampaignUseCaseInputDto from '../../../external/dto/find.ingestion.campaign.input.dto'

export default class FindIngestionCampaignUseCaseInput extends FindIngestionCampaignUseCaseInputDto {
  clientId: number
  constructor(data: FindIngestionCampaignUseCaseInputDto, clientId: number) {
    super(data)
    Object.assign(this, data)
    this.clientId = clientId
  }
}
