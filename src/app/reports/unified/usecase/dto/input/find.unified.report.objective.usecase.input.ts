import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'
import FindUnifiedReportObjectiveFiltersInterface from '../../../domain/interface/find.unified.report.objective.filters.interface'

export default class FindUnifiedReportObjectiveUseCaseInput
  implements BaseFindInput<FindUnifiedReportObjectiveFiltersInterface>
{
  page?: number
  itemsPerPage?: number
  sort?: string
  filters?: FindUnifiedReportObjectiveFiltersInterface

  constructor(input: Partial<FindUnifiedReportObjectiveUseCaseInput>) {
    Object.assign(this, input)
  }
}

