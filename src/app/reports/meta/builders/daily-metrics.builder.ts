import { IAdsInsights } from '../dtos/ads.insights.response'
import { DailyReportMetrics } from '../dtos/daily.report.metrics'
import BaseBuilder from './meta.base.builder'

export default class DailyMetricsBuilder extends BaseBuilder {
  public static build(
    insights: IAdsInsights[],
    conversionEventId: string,
  ): DailyReportMetrics {

    insights.sort((a, b) => new Date(a.date_start).getTime() - new Date(b.date_start).getTime())  

    const response: DailyReportMetrics = {
      cpa: [],
      cpm: [],
      cpe: [],
      cpc: [],
      cpv: [],
      cpale: [],
    }

    insights.forEach((insight) => {
      const metricsForDay = this.buildCommonMetrics(insight, conversionEventId)

      response.cpa.push({ date: insight.date_start, value: metricsForDay.cpa })
      response.cpm.push({ date: insight.date_start, value: metricsForDay.cpm })
      response.cpe.push({ date: insight.date_start, value: metricsForDay.cpe })
      response.cpc.push({ date: insight.date_start, value: metricsForDay.cpc })
      response.cpv.push({ date: insight.date_start, value: metricsForDay.cpv })
      response.cpale.push({
        date: insight.date_start,
        value: metricsForDay.cpale,
      })
    })

    return response
  }
}
