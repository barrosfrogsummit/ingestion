import NumberHelper from 'src/helpers/number.helper'
import UnifiedReport from '../../domain/entity/unified.report.entity'
import FindUnifiedReportBySlugAndHashUseCaseInput from '../dto/input/find.unified.report.by.slug.and.hash.usecase.input'
import { UnifiedMetrics } from './unified.metrics'
import { PlatformEnum } from 'src/domain/enums/platforms.enum'
import LiveData from '../dto/live.data'

export default class MetricsBuilder {
  private readonly unifiedReport: UnifiedReport
  private readonly period: string[]
  private readonly objectiveIds: number[]
  private readonly verticalIds: number[]
  private readonly platformIds: number[]
  private readonly campaignIds: number[]
  private readonly clientIds: number[]
  private readonly liveData: LiveData[]

  constructor(
    unifiedReport: UnifiedReport,
    input: FindUnifiedReportBySlugAndHashUseCaseInput,
    liveData: LiveData[],
  ) {
    this.unifiedReport = unifiedReport
    this.period = input.period
    this.objectiveIds = input.objectiveIds
    this.verticalIds = input.verticalIds
    this.platformIds = input.platformIds
    this.campaignIds = input.campaignIds
    this.clientIds = input.clientIds
    this.liveData = liveData
  }

  build(): UnifiedMetrics {
    return this.applyFilters().applyPercentMedia().getMetrics()
  }

  private applyFilters(): this {
    if (this.objectiveIds.length > 0) {
      this.unifiedReport.campaigns = this.unifiedReport.campaigns.filter((c) =>
        this.objectiveIds.includes(c.ingestionCampaign.objective?.id || -1),
      )
    }

    if (this.verticalIds.length > 0) {
      this.unifiedReport.campaigns = this.unifiedReport.campaigns.filter((c) =>
        this.verticalIds.includes(c.ingestionCampaign.vertical?.id || -1),
      )
    }

    if (this.platformIds.length > 0) {
      this.unifiedReport.campaigns = this.unifiedReport.campaigns.filter((c) =>
        this.platformIds.includes(
          c.ingestionCampaign.client.platform?.id || -1,
        ),
      )
    }

    if (this.campaignIds.length > 0) {
      this.unifiedReport.campaigns = this.unifiedReport.campaigns.filter((c) =>
        this.campaignIds.includes(c.ingestionCampaign.id || -1),
      )
    }

    if (this.clientIds.length > 0) {
      this.unifiedReport.campaigns = this.unifiedReport.campaigns.filter((c) =>
        this.clientIds.includes(c.ingestionCampaign.client.id || -1),
      )
    }

    if (this.period.length > 0) {
      this.unifiedReport.campaigns = this.unifiedReport.campaigns.filter(
        (c) => {
          return (c.ingestionCampaign.months =
            c.ingestionCampaign.months.filter((m) => {
              const monthStr = m.month.toString().padStart(2, '0')
              const yearStr = m.year.toString()
              const periodFormat = `${yearStr}-${monthStr}`
              return this.period.includes(periodFormat)
            }))
        },
      )
      this.unifiedReport.campaigns = this.unifiedReport.campaigns.filter(
        (c) => c.ingestionCampaign.months.length > 0,
      )
    }

    const parseLocalDate = (dateStr: string): Date => {
      const [year, month, day] = dateStr.split('-').map(Number)
      return new Date(year, month - 1, day)
    }

    const startDate = parseLocalDate(this.unifiedReport.startDate.toString())
    const endDate = parseLocalDate(this.unifiedReport.endDate.toString())

    endDate.setHours(23, 59, 59, 999)

    for (const campaign of this.unifiedReport.campaigns) {
      const ingestionCampaign = campaign.ingestionCampaign

      ingestionCampaign.months.forEach((month) => {
        month.data = month.data.filter((data) => {
          const dataDate = new Date(data.year, data.month - 1, data.day)
          return dataDate >= startDate && dataDate <= endDate
        })
      })

      ingestionCampaign.months = ingestionCampaign.months.filter(
        (month) => month.data.length > 0,
      )
    }

    return this
  }

  private applyPercentMedia(): this {
    for (const campaign of this.unifiedReport.campaigns) {
      const percentMedia = campaign.ingestionCampaign.mediaPercentage || 100

      for (const month of campaign.ingestionCampaign.months) {
        for (const data of month.data) {
          data.spent = this.calcPercentMedia(data.spent, percentMedia)
        }
      }
    }
    return this
  }

  private getMetrics(): UnifiedMetrics {
    const metrics = UnifiedMetrics.zero()

    for (const campaign of this.unifiedReport.campaigns) {
      const platform = campaign.ingestionCampaign.client.platform
      
      const liveDataForCampaign = this.liveData.find(ld => ld.externalId === campaign.ingestionCampaign.externalId)
      
      if (liveDataForCampaign) {
        metrics.reach += liveDataForCampaign.reach
        metrics.lifts += liveDataForCampaign.lifts
      }
      
      for (const month of campaign.ingestionCampaign.months) {
        for (const data of month.data) {
          metrics.impressions += NumberHelper.toNumber(data.impressions)
          metrics.spent += NumberHelper.toNumber(data.spent)
          metrics.conversions += NumberHelper.toNumber(data.conversions)
          metrics.linkClicks += NumberHelper.toNumber(data.linkClicks)
          metrics.registrations += NumberHelper.toNumber(data.registrations)
          metrics.reach += NumberHelper.toNumber(data.reach)
          metrics.engagement += NumberHelper.toNumber(data.engagement)
          metrics.postEngagement += NumberHelper.toNumber(data.postEngagement)
          metrics.thruplays += NumberHelper.toNumber(data.thruplays)
          metrics.views6s += NumberHelper.toNumber(data.views6s)
          metrics.listens100 += NumberHelper.toNumber(data.listens100)
          metrics.trueViewViews += NumberHelper.toNumber(data.trueViewViews)
          metrics.lifts += NumberHelper.toNumber(data.lifts)
          metrics.plays += NumberHelper.toNumber(data.plays)
          metrics.viewableImpressions += NumberHelper.toNumber(
            data.completedViewableImpressions,
          )
          metrics.completedViews += NumberHelper.toNumber(data.completedViews)

          if (platform.id === PlatformEnum.META) {
            metrics.clicks += NumberHelper.toNumber(data.linkClicks)
            metrics.views += NumberHelper.toNumber(data.thruplays)
          } else {
            metrics.clicks += NumberHelper.toNumber(data.clicks)
            metrics.views += NumberHelper.toNumber(data.views)
          }
        }
      }
    }

    return metrics.calculate()
  }

  private calcPercentMedia(value: number, percentMedia: number): number {
    if (percentMedia == 0) {
      return value
    }

    return value / (percentMedia / 100)
  }
}
