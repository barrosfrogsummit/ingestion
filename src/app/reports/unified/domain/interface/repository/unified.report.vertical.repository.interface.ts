import IBaseRepository from 'src/app/financial/domain/interfaces/base.repository.interface'
import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'
import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import UnifiedReportVertical from '../../entity/unified.report.vertical.entity'
import FindUnifiedReportVerticalFiltersInterface from '../find.unified.report.vertical.filters.interface'

export default interface IUnifiedReportVerticalRepository
  extends IBaseRepository<UnifiedReportVertical> {
  findAndFilter(
    input: BaseFindInput<FindUnifiedReportVerticalFiltersInterface>,
  ): Promise<BaseFindOutput<UnifiedReportVertical>>
  findByName(name: string): Promise<UnifiedReportVertical | null>
  findByNameInsensitive(name: string): Promise<UnifiedReportVertical | null>
}

