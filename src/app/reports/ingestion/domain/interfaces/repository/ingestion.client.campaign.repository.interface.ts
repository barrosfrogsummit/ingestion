import IBaseRepository from 'src/app/financial/domain/interfaces/base.repository.interface'
import IngestionClientCampaign from '../../entities/Ingestion.client.campaign.entity'
import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import FindIngestionCampaignFilters from '../find.ingestion.campaign.interface'

import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'

export default interface IIngestionClientCampaignRepository
  extends IBaseRepository<IngestionClientCampaign> {
  findAndFilter(
    input: BaseFindInput<FindIngestionCampaignFilters>,
  ): Promise<BaseFindOutput<IngestionClientCampaign>>
  findAllByIngestionClientId(
    ingestionClientId: number,
  ): Promise<IngestionClientCampaign[]>
  getCampaignsWithMoreThanOneMonth(): Promise<IngestionClientCampaign[]>
  getSyncedCampaignCountByClientIds(
    clientIds: number[],
  ): Promise<Map<number, number>>
}
