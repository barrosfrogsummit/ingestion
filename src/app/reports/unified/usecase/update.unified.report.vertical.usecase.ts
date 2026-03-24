import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { UnifiedReportVerticalRepositoryToken } from '../unified.report.token'
import IUnifiedReportVerticalRepository from '../domain/interface/repository/unified.report.vertical.repository.interface'
import UpdateUnifiedReportVerticalUseCaseInput from './dto/input/update.unified.report.vertical.usecase.input'
import UpdateUnifiedReportVerticalUseCaseOutput from './dto/output/update.unified.report.vertical.usecase.output'
import UnifiedReportVerticalNotFoundError from 'src/domain/errors/unified.report.vertical.not.found.error'
import UnifiedReportVerticalAlreadyExistsError from 'src/domain/errors/unified.report.vertical.already.exists.error'
import UnifiedReportVerticalOutrosCannotBeUpdatedError from 'src/domain/errors/unified.report.vertical.outros.cannot.be.updated.error'
import { Not } from 'typeorm'

@Injectable()
export default class UpdateUnifiedReportVerticalUseCase
  implements
    IUseCase<
      UpdateUnifiedReportVerticalUseCaseInput,
      UpdateUnifiedReportVerticalUseCaseOutput
    >
{
  private readonly OUTROS_ID = 1

  constructor(
    @Inject(UnifiedReportVerticalRepositoryToken)
    private readonly verticalRepository: IUnifiedReportVerticalRepository,
  ) {}
  private readonly logger = new Logger(UpdateUnifiedReportVerticalUseCase.name)

  async run(
    input: UpdateUnifiedReportVerticalUseCaseInput,
  ): Promise<UpdateUnifiedReportVerticalUseCaseOutput> {
    this.logger.log(
      'Running UpdateUnifiedReportVerticalUseCase with input: ' +
        JSON.stringify(input),
    )

    if (input.id == this.OUTROS_ID) {
      throw new UnifiedReportVerticalOutrosCannotBeUpdatedError()
    }

    const vertical = await this.verticalRepository.findOne({
      where: { id: input.id },
    })

    if (!vertical) {
      throw new UnifiedReportVerticalNotFoundError(input.id)
    }

    const existingVertical = await this.verticalRepository.findOne({
      where: { name: input.name, id: Not(input.id) },
    })

    if (existingVertical) {
      throw new UnifiedReportVerticalAlreadyExistsError(input.name)
    }

    vertical.name = input.name

    const updatedVertical = await this.verticalRepository.saveOne(vertical)

    this.logger.log('Unified Report Vertical updated successfully')
    return new UpdateUnifiedReportVerticalUseCaseOutput(updatedVertical)
  }
}

