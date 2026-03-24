import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import UnifiedReportVertical from '../../../domain/entity/unified.report.vertical.entity'

export default class FindUnifiedReportVerticalUseCaseOutput
  implements BaseFindOutput<UnifiedReportVertical>
{
  total: number
  page: number
  itemsPerPage: number
  pages: number
  items: UnifiedReportVertical[]
}

