import IBaseRepository from 'src/app/financial/domain/interfaces/base.repository.interface'
import UnifiedReportCampaign from '../../entity/unified.report.campaign.entity'

export default interface IUnifiedReportCampaignRepository
  extends IBaseRepository<UnifiedReportCampaign> {}
