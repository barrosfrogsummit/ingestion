import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { UnifiedReportVerticalRepositoryToken } from '../unified.report.token'
import IUnifiedReportVerticalRepository from '../domain/interface/repository/unified.report.vertical.repository.interface'
import FindUnifiedReportVerticalUseCaseInput from './dto/input/find.unified.report.vertical.usecase.input'
import FindUnifiedReportVerticalUseCaseOutput from './dto/output/find.unified.report.vertical.usecase.output'

@Injectable()
export default class FindUnifiedReportVerticalUseCase
  implements
    IUseCase<
      FindUnifiedReportVerticalUseCaseInput,
      FindUnifiedReportVerticalUseCaseOutput
    >
{
  constructor(
    @Inject(UnifiedReportVerticalRepositoryToken)
    private readonly verticalRepository: IUnifiedReportVerticalRepository,
  ) {}
  private readonly logger = new Logger(FindUnifiedReportVerticalUseCase.name)

  async run(
    input: FindUnifiedReportVerticalUseCaseInput,
  ): Promise<FindUnifiedReportVerticalUseCaseOutput> {
    this.logger.log(
      'Running FindUnifiedReportVerticalUseCase with input: ' +
        JSON.stringify(input),
    )

    const result = await this.verticalRepository.findAndFilter(input)

    this.logger.log('Unified Report Verticals found successfully')
    return result
  }
}

