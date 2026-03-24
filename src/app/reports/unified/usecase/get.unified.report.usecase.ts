import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import GetUnifiedReportUseCaseInput from './dto/input/get.unified.report.usecase.input'

import { UnifiedReportRepositoryToken } from '../unified.report.token'
import IUnifiedReportRepository from '../domain/interface/repository/unified.report.repository.interface'
import { GetUnifiedReportUseCaseOutput } from './dto/output/get.unified.report.usecase.output'
import EntityNotFoundError from 'src/domain/errors/entity.not.found.error'
import UnifiedReport from '../domain/entity/unified.report.entity'

@Injectable()
export default class GetUnifiedReportUseCase
  implements
    IUseCase<GetUnifiedReportUseCaseInput, GetUnifiedReportUseCaseOutput>
{
  constructor(
    @Inject(UnifiedReportRepositoryToken)
    private readonly unifiedRepository: IUnifiedReportRepository,
  ) {}
  private readonly logger = new Logger(GetUnifiedReportUseCase.name)

  async run(
    input: GetUnifiedReportUseCaseInput,
  ): Promise<GetUnifiedReportUseCaseOutput> {
    this.logger.log('Starting GetUnifiedReportUseCase')

    const unified = await this.unifiedRepository.findOneByIdWithRelations(
      input.id.toString(),
    )
    if (!unified) throw new EntityNotFoundError(UnifiedReport)

    return new GetUnifiedReportUseCaseOutput(unified)
  }
}
