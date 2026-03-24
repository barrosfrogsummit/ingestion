import IngestionClientCampaign from 'src/app/reports/ingestion/domain/entities/Ingestion.client.campaign.entity'
import PartialClass from 'src/domain/base/partial'
import IngestionClient from '../../../domain/entities/Ingestion.client.entity'

export default class FindCampaignByClientIdUseCaseOutput extends PartialClass {
  client: IngestionClient[]
  campaigns: IngestionClientCampaign[]

}
