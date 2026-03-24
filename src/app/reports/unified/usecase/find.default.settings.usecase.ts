import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { UnifiedReportDefaultSettingRepositoryToken } from '../unified.report.token'
import IUnifiedReportDefaultSettingRepository from '../domain/interface/repository/unified.report.default.setting.repository.interface'
import FindUnifiedDefaultSettingUseCaseInput from './dto/input/find.default.settings.usecase.input'
import FindUnifiedDefaultSettingUseCaseOutput from './dto/output/find.default.settings.usecase.output'

@Injectable()
export default class FindUnifiedDefaultSettingUseCase
  implements
    IUseCase<
      FindUnifiedDefaultSettingUseCaseInput,
      FindUnifiedDefaultSettingUseCaseOutput
    >
{
  constructor(
    @Inject(UnifiedReportDefaultSettingRepositoryToken)
    private readonly unifiedReportDefaultSettingRepository: IUnifiedReportDefaultSettingRepository,
  ) {}
  private readonly logger = new Logger(FindUnifiedDefaultSettingUseCase.name)
  async run(
    _input: FindUnifiedDefaultSettingUseCaseInput,
  ): Promise<FindUnifiedDefaultSettingUseCaseOutput> {
    this.logger.log('Starting FindUnifiedDefaultSettingUseCase')

    const settings = await this.unifiedReportDefaultSettingRepository.find()

    this.logger.log(
      'finished FindUnifiedDefaultSettingUseCase found:',
      settings.length,
    )
    return settings || []
  }
}
