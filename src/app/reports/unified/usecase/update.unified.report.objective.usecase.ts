import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { UnifiedReportObjectiveRepositoryToken } from '../unified.report.token'
import IUnifiedReportObjectiveRepository from '../domain/interface/repository/unified.report.objective.repository.interface'
import UpdateUnifiedReportObjectiveUseCaseInput from './dto/input/update.unified.report.objective.usecase.input'
import UpdateUnifiedReportObjectiveUseCaseOutput from './dto/output/update.unified.report.objective.usecase.output'
import UnifiedReportObjectiveNotFoundError from 'src/domain/errors/unified.report.objective.not.found.error'
import UnifiedReportObjectiveAlreadyExistsError from 'src/domain/errors/unified.report.objective.already.exists.error'
import UnifiedReportObjectiveOutrosCannotBeUpdatedError from 'src/domain/errors/unified.report.objective.outros.cannot.be.updated.error'
import { Not } from 'typeorm'

@Injectable()
export default class UpdateUnifiedReportObjectiveUseCase
  implements
    IUseCase<
      UpdateUnifiedReportObjectiveUseCaseInput,
      UpdateUnifiedReportObjectiveUseCaseOutput
    >
{
  private readonly OUTROS_ID = 1

  constructor(
    @Inject(UnifiedReportObjectiveRepositoryToken)
    private readonly objectiveRepository: IUnifiedReportObjectiveRepository,
  ) {}
  private readonly logger = new Logger(UpdateUnifiedReportObjectiveUseCase.name)

  async run(
    input: UpdateUnifiedReportObjectiveUseCaseInput,
  ): Promise<UpdateUnifiedReportObjectiveUseCaseOutput> {
    this.logger.log(
      'Running UpdateUnifiedReportObjectiveUseCase with input: ' +
        JSON.stringify(input),
    )
    if (input.id == this.OUTROS_ID) {
      throw new UnifiedReportObjectiveOutrosCannotBeUpdatedError()
    }

    const objective = await this.objectiveRepository.findOne({
      where: { id: input.id },
    })

    if (!objective) {
      throw new UnifiedReportObjectiveNotFoundError(input.id)
    }

    const existingObjective = await this.objectiveRepository.findOne({
      where: { name: input.name, id: Not(input.id) },
    })

    if (existingObjective) {
      throw new UnifiedReportObjectiveAlreadyExistsError(input.name)
    }

    objective.name = input.name

    const updatedObjective = await this.objectiveRepository.saveOne(objective)

    this.logger.log('Unified Report Objective updated successfully')
    return new UpdateUnifiedReportObjectiveUseCaseOutput(updatedObjective)
  }
}
