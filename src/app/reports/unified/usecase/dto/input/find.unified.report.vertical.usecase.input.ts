import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'
import FindUnifiedReportVerticalFiltersInterface from '../../../domain/interface/find.unified.report.vertical.filters.interface'

export default class FindUnifiedReportVerticalUseCaseInput
  implements BaseFindInput<FindUnifiedReportVerticalFiltersInterface>
{
  page?: number
  itemsPerPage?: number
  sort?: string
  filters?: FindUnifiedReportVerticalFiltersInterface

  constructor(input: Partial<FindUnifiedReportVerticalUseCaseInput>) {
    Object.assign(this, input)
  }
}

