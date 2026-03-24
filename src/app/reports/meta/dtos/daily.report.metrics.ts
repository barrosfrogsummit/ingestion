interface DailyMetric {
  date: string
  value: number
}

export interface DailyReportMetrics {
  cpa: DailyMetric[]
  cpm: DailyMetric[]
  cpe: DailyMetric[]
  cpc: DailyMetric[]
  cpv: DailyMetric[]
  cpale: DailyMetric[]
}
