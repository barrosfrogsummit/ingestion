import { Injectable } from '@nestjs/common'
import BaseRepository from 'src/app/financial/external/repositories/base.repository'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import UnifiedReportDefaultSetting from '../../domain/entity/unified.report.default.setting.entity'
import IUnifiedReportDefaultSettingRepository from '../../domain/interface/repository/unified.report.default.setting.repository.interface'

@Injectable()
export default class UnifiedReportDefaultSettingRepository
  extends BaseRepository<UnifiedReportDefaultSetting>
  implements IUnifiedReportDefaultSettingRepository
{
  constructor(
    @InjectRepository(UnifiedReportDefaultSetting)
    protected readonly repository: Repository<UnifiedReportDefaultSetting>,
  ) {
    super(repository)
  }
}
