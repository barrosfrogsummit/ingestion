import IBaseRepository from 'src/app/financial/domain/interfaces/base.repository.interface'
import IngestionCampaignMonth from '../../entities/ingestion.campaign.month.entity'

export default interface IIngestionCampaignMonthRepository
  extends IBaseRepository<IngestionCampaignMonth> {
  deleteByCampaignMonthIds(monthIds: number[]): Promise<void>
}
