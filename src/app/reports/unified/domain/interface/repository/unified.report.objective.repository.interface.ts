import IBaseRepository from 'src/app/financial/domain/interfaces/base.repository.interface'
import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'
import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import UnifiedReportObjective from '../../entity/unified.report.objective.entity'
import FindUnifiedReportObjectiveFiltersInterface from '../find.unified.report.objective.filters.interface'

export default interface IUnifiedReportObjectiveRepository
  extends IBaseRepository<UnifiedReportObjective> {
  findAndFilter(
    input: BaseFindInput<FindUnifiedReportObjectiveFiltersInterface>,
  ): Promise<BaseFindOutput<UnifiedReportObjective>>
  findByName(name: string): Promise<UnifiedReportObjective | null>
  findByNameInsensitive(name: string): Promise<UnifiedReportObjective | null>
}

