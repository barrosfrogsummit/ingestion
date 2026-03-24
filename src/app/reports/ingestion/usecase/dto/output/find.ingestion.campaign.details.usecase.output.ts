
import IngestionClientCampaign from '../../../domain/entities/Ingestion.client.campaign.entity'

export default class FindIngestionCampaignDetailsUseCaseOutput extends IngestionClientCampaign {
    constructor(data: Partial<FindIngestionCampaignDetailsUseCaseOutput>) {
        super()
        Object.assign(this, data)
    }
}