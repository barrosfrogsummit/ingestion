import FindUnifiedReportBySlugAndHashUseCaseDto from '../../../external/dto/find.unified.report.by.slug.and.hash.usecase.dto'
import { ChartType } from '../../enums/chart.type.enum'

export default class FindUnifiedReportBySlugAndHashUseCaseInput extends FindUnifiedReportBySlugAndHashUseCaseDto {
  slug: string
  hash: string
  period: string[]
  objectiveIds: number[]
  verticalIds: number[]
  platformIds: number[]
  campaignIds: number[]
  clientIds: number[]
  chartType?: ChartType
  constructor(data: FindUnifiedReportBySlugAndHashUseCaseInput) {
    super(data)
    this.slug = data.slug
    this.hash = data.hash
    this.period = data.period
    this.objectiveIds = data.objectiveIds
    this.verticalIds = data.verticalIds
    this.platformIds = data.platformIds
    this.campaignIds = data.campaignIds
    this.clientIds = data.clientIds
    this.chartType = data.chartType
  }
}
