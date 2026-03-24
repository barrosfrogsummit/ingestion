import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import UpdateUnifiedReportDefaultSettingsUseCaseInput from './dto/input/update.unified.report.default.settings.usecase.input'
import UpdateUnifiedReportDefaultSettingsUseCaseOutput from './dto/output/update.unified.report.default.settings.usecase.output'
import { UnifiedReportDefaultSettingRepositoryToken } from '../unified.report.token'
import IUnifiedReportDefaultSettingRepository from '../domain/interface/repository/unified.report.default.setting.repository.interface'

import UnifiedReportDefaultSetting from '../domain/entity/unified.report.default.setting.entity'
import EntityNotFoundError from 'src/domain/errors/entity.not.found.error'

@Injectable()
export default class UpdateUnifiedReportDefaultSettingsUseCase
  implements
    IUseCase<
      UpdateUnifiedReportDefaultSettingsUseCaseInput,
      UpdateUnifiedReportDefaultSettingsUseCaseOutput
    >
{
  constructor(
    @Inject(UnifiedReportDefaultSettingRepositoryToken)
    private readonly unifiedReportDefaultSettingRepository: IUnifiedReportDefaultSettingRepository,
  ) {}

  private readonly logger = new Logger(
    UpdateUnifiedReportDefaultSettingsUseCase.name,
  )
  async run(
    input: UpdateUnifiedReportDefaultSettingsUseCaseInput,
  ): Promise<UpdateUnifiedReportDefaultSettingsUseCaseOutput> {
    this.logger.log('Starting UpdateUnifiedReportDefaultSettingsUseCase')
    const defaultSettings =
      await this.unifiedReportDefaultSettingRepository.findOneBy({
        id: input.id,
      })

    if (!defaultSettings)
      throw new EntityNotFoundError(UnifiedReportDefaultSetting)

    const payload = { ...defaultSettings, enabled: input.enabled }

    const [defaultSettingsUpdated] =
      await this.unifiedReportDefaultSettingRepository.save([payload])

    return defaultSettingsUpdated
  }
}
