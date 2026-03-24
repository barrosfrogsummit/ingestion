import { Inject, Injectable, Logger } from '@nestjs/common'
import DeleteUnifiedReportUseCaseInput from './dto/input/delete.unified.report.usecase.input'
import DeleteUnifiedReportUseCaseOutput from './dto/output/delete.unified.report.usecase.output'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { UnifiedReportRepositoryToken } from '../unified.report.token'
import IUnifiedReportRepository from '../domain/interface/repository/unified.report.repository.interface'

import UnifiedReport from '../domain/entity/unified.report.entity'
import EntityNotFoundError from 'src/domain/errors/entity.not.found.error'

@Injectable()
export default class DeleteUnifiedReportUseCase
  implements IUseCase<DeleteUnifiedReportUseCaseInput, DeleteUnifiedReportUseCaseOutput>
{
  constructor(
    @Inject(UnifiedReportRepositoryToken)
    private readonly repository: IUnifiedReportRepository,
  ) {}

  private readonly logger = new Logger(DeleteUnifiedReportUseCase.name)
  async run(
    input: DeleteUnifiedReportUseCaseInput,
  ): Promise<DeleteUnifiedReportUseCaseOutput> {
    this.logger.log(`Starting DeleteUnifiedReportRepository id: ${input.id}`)

    const unified = await this.repository.findOne({ where: { id: input.id } })

    if (!unified) throw new EntityNotFoundError(UnifiedReport)

    await this.repository.softDelete(unified.id)

    return new DeleteUnifiedReportUseCaseOutput({
      message: 'Relatório unificado excluído com sucesso.',
      id: unified.id,
      deleteAt: unified.deletedAt,
    })
  }
}
