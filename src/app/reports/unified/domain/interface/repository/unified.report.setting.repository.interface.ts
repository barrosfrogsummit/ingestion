import IBaseRepository from 'src/app/financial/domain/interfaces/base.repository.interface'
import UnifiedReportSetting from '../../entity/unified.report.setting.entity'

export default interface IUnifiedReportSettingRepository
  extends IBaseRepository<UnifiedReportSetting> {}
