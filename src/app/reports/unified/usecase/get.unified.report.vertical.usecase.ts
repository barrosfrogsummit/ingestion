import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { UnifiedReportVerticalRepositoryToken } from '../unified.report.token'
import IUnifiedReportVerticalRepository from '../domain/interface/repository/unified.report.vertical.repository.interface'
import GetUnifiedReportVerticalUseCaseInput from './dto/input/get.unified.report.vertical.usecase.input'
import GetUnifiedReportVerticalUseCaseOutput from './dto/output/get.unified.report.vertical.usecase.output'
import UnifiedReportVerticalNotFoundError from 'src/domain/errors/unified.report.vertical.not.found.error'

@Injectable()
export default class GetUnifiedReportVerticalUseCase
  implements
    IUseCase<
      GetUnifiedReportVerticalUseCaseInput,
      GetUnifiedReportVerticalUseCaseOutput
    >
{
  constructor(
    @Inject(UnifiedReportVerticalRepositoryToken)
    private readonly verticalRepository: IUnifiedReportVerticalRepository,
  ) {}
  private readonly logger = new Logger(GetUnifiedReportVerticalUseCase.name)

  async run(
    input: GetUnifiedReportVerticalUseCaseInput,
  ): Promise<GetUnifiedReportVerticalUseCaseOutput> {
    this.logger.log(
      'Running GetUnifiedReportVerticalUseCase with input: ' +
        JSON.stringify(input),
    )

    const vertical = await this.verticalRepository.findOne({
      where: { id: input.id },
    })

    if (!vertical) {
      throw new UnifiedReportVerticalNotFoundError(input.id)
    }

    this.logger.log('Unified Report Vertical found successfully')
    return new GetUnifiedReportVerticalUseCaseOutput(vertical)
  }
}

