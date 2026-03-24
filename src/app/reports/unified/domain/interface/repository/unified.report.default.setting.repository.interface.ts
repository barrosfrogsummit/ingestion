import IBaseRepository from 'src/app/financial/domain/interfaces/base.repository.interface'
import UnifiedReportDefaultSetting from '../../entity/unified.report.default.setting.entity'

export default interface IUnifiedReportDefaultSettingRepository
  extends IBaseRepository<UnifiedReportDefaultSetting> {}
