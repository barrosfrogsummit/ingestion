import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { UnifiedReportObjectiveRepositoryToken } from '../unified.report.token'
import IUnifiedReportObjectiveRepository from '../domain/interface/repository/unified.report.objective.repository.interface'
import FindUnifiedReportObjectiveUseCaseInput from './dto/input/find.unified.report.objective.usecase.input'
import FindUnifiedReportObjectiveUseCaseOutput from './dto/output/find.unified.report.objective.usecase.output'

@Injectable()
export default class FindUnifiedReportObjectiveUseCase
  implements
    IUseCase<
      FindUnifiedReportObjectiveUseCaseInput,
      FindUnifiedReportObjectiveUseCaseOutput
    >
{
  constructor(
    @Inject(UnifiedReportObjectiveRepositoryToken)
    private readonly objectiveRepository: IUnifiedReportObjectiveRepository,
  ) {}
  private readonly logger = new Logger(FindUnifiedReportObjectiveUseCase.name)

  async run(
    input: FindUnifiedReportObjectiveUseCaseInput,
  ): Promise<FindUnifiedReportObjectiveUseCaseOutput> {
    this.logger.log(
      'Running FindUnifiedReportObjectiveUseCase with input: ' +
        JSON.stringify(input),
    )

    const result = await this.objectiveRepository.findAndFilter(input)

    this.logger.log('Unified Report Objectives found successfully')
    return result
  }
}

