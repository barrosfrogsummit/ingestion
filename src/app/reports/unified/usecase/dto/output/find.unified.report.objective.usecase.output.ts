import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import UnifiedReportObjective from '../../../domain/entity/unified.report.objective.entity'

export default class FindUnifiedReportObjectiveUseCaseOutput
  implements BaseFindOutput<UnifiedReportObjective>
{
  total: number
  page: number
  itemsPerPage: number
  pages: number
  items: UnifiedReportObjective[]
}

