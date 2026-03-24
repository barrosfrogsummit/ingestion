import { Injectable } from '@nestjs/common'
import BaseRepository from 'src/app/financial/external/repositories/base.repository'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import UnifiedReportSetting from '../../domain/entity/unified.report.setting.entity'
import IUnifiedReportSettingRepository from '../../domain/interface/repository/unified.report.setting.repository.interface'

@Injectable()
export default class UnifiedReportSettingRepository
  extends BaseRepository<UnifiedReportSetting>
  implements IUnifiedReportSettingRepository
{
  constructor(
    @InjectRepository(UnifiedReportSetting)
    protected readonly repository: Repository<UnifiedReportSetting>,
  ) {
    super(repository)
  }
}
