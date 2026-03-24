import { Platform } from 'src/domain/entities/platform.entity'
import UnifiedReportSetting from '../../../domain/entity/unified.report.setting.entity'
import UnifiedReportObjective from '../../../domain/entity/unified.report.objective.entity'

export interface FormattedItem {
  id: number
  name: string
  startDate: string | Date
  endDate: string | Date
  platforms: Platform[]
  status: string
  settings?: UnifiedReportSetting[]
  url: string
  hash: string
  objective: UnifiedReportObjective
  createdAt: Date
}

export default class ListUnifiedReportUseCaseOutput {
  total: number
  page: number
  itemsPerPage: number
  pages: number
  items: FormattedItem[]

  constructor(data: ListUnifiedReportUseCaseOutput) {
    this.total = data.total
    this.page = data.page
    this.itemsPerPage = data.itemsPerPage
    this.pages = data.pages
    this.items = data.items
  }
}
