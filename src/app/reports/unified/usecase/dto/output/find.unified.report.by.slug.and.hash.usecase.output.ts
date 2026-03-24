import UnifiedReport from '../../../domain/entity/unified.report.entity'
import UnifiedReportSetting from '../../../domain/entity/unified.report.setting.entity'
import { UnifiedMetrics } from '../../builders/unified.metrics'
import { ChartType } from '../../enums/chart.type.enum'

export interface ReportDetailsDto {
  id: number
  name: string
  startDate: string | null
  endDate: string | null
  url: string
  hash: string
  settings: UnifiedReportSetting[]
}

export interface ObjectiveDto {
  id: number
  name: string
}

export interface VerticalDto {
  id: number
  name: string
}

export interface UnifiedFilterOptionDto {
  id: number
  name: string
}

export interface UnifiedFilterYear {
  year: number
  months: number[]
}

export interface UnifiedFiltersDto {
  platforms: UnifiedFilterOptionDto[]
  objectives: UnifiedFilterOptionDto[]
  verticals: UnifiedFilterOptionDto[]
  years: UnifiedFilterYear[]
  campaigns: UnifiedFilterOptionDto[]
}

export interface ChartDataItem {
  name: string
  value: number
  month: number
  year: number
  investimentoTotal: number
}

export interface ChartDto {
  type: ChartType
  data: ChartDataItem[]
}

export interface FindUnifiedReportBySlugAndHashUseCaseOutput {
  report: UnifiedReport
  metrics: UnifiedMetrics
  filters: UnifiedFiltersDto
  chart?: ChartDto
}


