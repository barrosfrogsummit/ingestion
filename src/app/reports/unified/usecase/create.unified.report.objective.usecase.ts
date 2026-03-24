import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { UnifiedReportObjectiveRepositoryToken } from '../unified.report.token'
import IUnifiedReportObjectiveRepository from '../domain/interface/repository/unified.report.objective.repository.interface'
import CreateUnifiedReportObjectiveUseCaseInput from './dto/input/create.unified.report.objective.usecase.input'
import CreateUnifiedReportObjectiveUseCaseOutput from './dto/output/create.unified.report.objective.usecase.output'
import UnifiedReportObjectiveAlreadyExistsError from 'src/domain/errors/unified.report.objective.already.exists.error'

@Injectable()
export default class CreateUnifiedReportObjectiveUseCase
  implements
    IUseCase<
      CreateUnifiedReportObjectiveUseCaseInput,
      CreateUnifiedReportObjectiveUseCaseOutput
    >
{
  constructor(
    @Inject(UnifiedReportObjectiveRepositoryToken)
    private readonly objectiveRepository: IUnifiedReportObjectiveRepository,
  ) {}
  private readonly logger = new Logger(
    CreateUnifiedReportObjectiveUseCase.name,
  )

  async run(
    input: CreateUnifiedReportObjectiveUseCaseInput,
  ): Promise<CreateUnifiedReportObjectiveUseCaseOutput> {
    this.logger.log(
      'Running CreateUnifiedReportObjectiveUseCase with input: ' +
        JSON.stringify(input),
    )

    const objectiveExists = await this.objectiveRepository.findByName(
      input.name,
    )

    if (objectiveExists) {
      throw new UnifiedReportObjectiveAlreadyExistsError(input.name)
    }

    const objective = await this.objectiveRepository.saveOne(input)

    this.logger.log('Unified Report Objective created successfully')
    return new CreateUnifiedReportObjectiveUseCaseOutput(objective)
  }
}

