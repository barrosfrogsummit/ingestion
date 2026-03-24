import IBaseRepository from 'src/app/financial/domain/interfaces/base.repository.interface'
import UnifiedReport from '../../entity/unified.report.entity'
import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'
import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import ListUnifiedReportFiltersInterface from '../list.unified.report.filters.interface'

export default interface IUnifiedReportRepository
  extends IBaseRepository<UnifiedReport> {
  findAndFilter(
    input: BaseFindInput<ListUnifiedReportFiltersInterface>,
  ): Promise<BaseFindOutput<UnifiedReport>>
  findOneByIdWithRelations(id: string): Promise<UnifiedReport | null>
  findBySlugAndHash(
    input: ListUnifiedReportFiltersInterface,
  ): Promise<UnifiedReport | null>
}
