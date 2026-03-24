import IBaseRepository from 'src/app/financial/domain/interfaces/base.repository.interface'
import IngestionCampaignMonthData from '../../entities/ingestion.campaign.month.data.entity'

export default interface IIngestionCampaignMonthDataRepository
  extends IBaseRepository<IngestionCampaignMonthData> {}
