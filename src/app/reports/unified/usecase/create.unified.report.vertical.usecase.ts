import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { UnifiedReportVerticalRepositoryToken } from '../unified.report.token'
import IUnifiedReportVerticalRepository from '../domain/interface/repository/unified.report.vertical.repository.interface'
import CreateUnifiedReportVerticalUseCaseInput from './dto/input/create.unified.report.vertical.usecase.input'
import CreateUnifiedReportVerticalUseCaseOutput from './dto/output/create.unified.report.vertical.usecase.output'
import UnifiedReportVerticalAlreadyExistsError from 'src/domain/errors/unified.report.vertical.already.exists.error'

@Injectable()
export default class CreateUnifiedReportVerticalUseCase
  implements
    IUseCase<
      CreateUnifiedReportVerticalUseCaseInput,
      CreateUnifiedReportVerticalUseCaseOutput
    >
{
  constructor(
    @Inject(UnifiedReportVerticalRepositoryToken)
    private readonly verticalRepository: IUnifiedReportVerticalRepository,
  ) {}
  private readonly logger = new Logger(CreateUnifiedReportVerticalUseCase.name)

  async run(
    input: CreateUnifiedReportVerticalUseCaseInput,
  ): Promise<CreateUnifiedReportVerticalUseCaseOutput> {
    this.logger.log(
      'Running CreateUnifiedReportVerticalUseCase with input: ' +
        JSON.stringify(input),
    )

    const verticalExists = await this.verticalRepository.findByName(input.name)

    if (verticalExists) {
      throw new UnifiedReportVerticalAlreadyExistsError(input.name)
    }

    const vertical = await this.verticalRepository.saveOne(input)

    this.logger.log('Unified Report Vertical created successfully')
    return new CreateUnifiedReportVerticalUseCaseOutput(vertical)
  }
}

