import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { UnifiedReportObjectiveRepositoryToken } from '../unified.report.token'
import IUnifiedReportObjectiveRepository from '../domain/interface/repository/unified.report.objective.repository.interface'
import GetUnifiedReportObjectiveUseCaseInput from './dto/input/get.unified.report.objective.usecase.input'
import GetUnifiedReportObjectiveUseCaseOutput from './dto/output/get.unified.report.objective.usecase.output'
import UnifiedReportObjectiveNotFoundError from 'src/domain/errors/unified.report.objective.not.found.error'

@Injectable()
export default class GetUnifiedReportObjectiveUseCase
  implements
    IUseCase<
      GetUnifiedReportObjectiveUseCaseInput,
      GetUnifiedReportObjectiveUseCaseOutput
    >
{
  constructor(
    @Inject(UnifiedReportObjectiveRepositoryToken)
    private readonly objectiveRepository: IUnifiedReportObjectiveRepository,
  ) {}
  private readonly logger = new Logger(GetUnifiedReportObjectiveUseCase.name)

  async run(
    input: GetUnifiedReportObjectiveUseCaseInput,
  ): Promise<GetUnifiedReportObjectiveUseCaseOutput> {
    this.logger.log(
      'Running GetUnifiedReportObjectiveUseCase with input: ' +
        JSON.stringify(input),
    )

    const objective = await this.objectiveRepository.findOne({
      where: { id: input.id },
    })

    if (!objective) {
      throw new UnifiedReportObjectiveNotFoundError(input.id)
    }

    this.logger.log('Unified Report Objective found successfully')
    return new GetUnifiedReportObjectiveUseCaseOutput(objective)
  }
}

