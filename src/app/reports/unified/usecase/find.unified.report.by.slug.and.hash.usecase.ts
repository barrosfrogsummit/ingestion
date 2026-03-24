import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { UnifiedReportRepositoryToken } from '../unified.report.token'
import IUnifiedReportRepository from '../domain/interface/repository/unified.report.repository.interface'
import UnifiedReport from '../domain/entity/unified.report.entity'

import FindUnifiedReportBySlugAndHashUseCaseInput from './dto/input/find.unified.report.by.slug.and.hash.usecase.input'
import {
  FindUnifiedReportBySlugAndHashUseCaseOutput,
  UnifiedFilterOptionDto,
  UnifiedFiltersDto,
  UnifiedFilterYear,
  ChartDto,
  ChartDataItem,
} from './dto/output/find.unified.report.by.slug.and.hash.usecase.output'
import MetricsBuilder from './builders/metrics.builder'
import { UnifiedMetrics } from './builders/unified.metrics'
import NumberHelper from 'src/helpers/number.helper'
import { ChartType } from './enums/chart.type.enum'
import IMetaService from '../../meta/domain/interfaces/meta.service.interface'
import { MetaServiceToken } from '../../meta/meta.tokens'
import MetaCampaignMetrics from '../../meta/dtos/get.meta.campaign.basic.response'
import LiveData from './dto/live.data'
import DateHelper from 'src/helpers/date.helper'

@Injectable()
export default class FindUnifiedReportBySlugAndHashUseCase
  implements
    IUseCase<
      FindUnifiedReportBySlugAndHashUseCaseInput,
      FindUnifiedReportBySlugAndHashUseCaseOutput
    >
{
  constructor(
    @Inject(UnifiedReportRepositoryToken)
    private readonly unifiedReportRepository: IUnifiedReportRepository,

    @Inject(MetaServiceToken)
    private readonly metaService: IMetaService,
  ) {}

  private readonly logger = new Logger(
    FindUnifiedReportBySlugAndHashUseCase.name,
  )

  async run(
    input: FindUnifiedReportBySlugAndHashUseCaseInput,
  ): Promise<FindUnifiedReportBySlugAndHashUseCaseOutput> {
    this.logger.log('Starting FindUnifiedReportBySlugAndHashUseCase')

    const unifiedReportForFilters = await this.getUnifiedReportForFilters(input)

    const unifiedReport = await this.getUnifiedReport(input)

    const output: FindUnifiedReportBySlugAndHashUseCaseOutput = {
      metrics: await this.buildMetrics(unifiedReport, input),
      filters: this.buildFilters(unifiedReportForFilters),
      report: this.buildReport(unifiedReport),
    }

    const chartType = input.chartType || ChartType.PLATFORM
    output.chart = this.buildChart(unifiedReport, { ...input, chartType })

    return output
  }

  private buildFilters(unifiedReport: UnifiedReport): UnifiedFiltersDto {
    const campaigns = unifiedReport.campaigns.map((c) => c.ingestionCampaign)
    const verticals = this.uniqueOptions(campaigns.map((c) => c.vertical))
    const objectives = this.uniqueOptions(campaigns.map((c) => c.objective))
    const platforms = this.uniqueOptions(
      campaigns.map((c) => c.client.platform),
    )
    const years = this.getYearsFromReport(unifiedReport)
    const filterCampaigns = campaigns.map((x) => {
      return { id: x.id, name: x.name }
    })
    return {
      verticals,
      objectives,
      platforms,
      years,
      campaigns: filterCampaigns,
    }
  }

  private buildReport(unifiedReport: UnifiedReport): UnifiedReport {
    const outputUnified = structuredClone(unifiedReport)
    delete outputUnified.campaigns
    return outputUnified
  }

  private async buildMetrics(
    unifiedReport: UnifiedReport,
    input: FindUnifiedReportBySlugAndHashUseCaseInput,
  ): Promise<UnifiedMetrics> {
    const unifiedReportClean = this.removeLiveData(unifiedReport)
    const liveData = await this.getLiveData(unifiedReportClean)
    return new MetricsBuilder(unifiedReport, input, liveData).build()
  }

  private removeLiveData(unifiedReport: UnifiedReport): UnifiedReport {
    for (const reportCampaign of unifiedReport.campaigns) {
      const ingestionCampaign = reportCampaign.ingestionCampaign

      for (const month of ingestionCampaign.months ?? []) {
        month.data = (month.data ?? []).map((dataItem) => {
          dataItem.lifts = 0
          dataItem.reach = 0
          return dataItem
        })
      }
    }

    return unifiedReport
  }

  private async getLiveData(unifiedReport: UnifiedReport): Promise<LiveData[]> {
    const listOfAllExternalIds = unifiedReport.campaigns.map(
      (c) => c.ingestionCampaign.externalId,
    )

    const responses: { externalId: string; data: MetaCampaignMetrics }[] =
      await Promise.all(
        listOfAllExternalIds.map(async (externalId) => ({
          externalId,
          data: await this.metaService.getCampaignMetrics(
            externalId,
            null,
            DateHelper.parseDateWithoutTimezone(unifiedReport.startDate.toString()),
            DateHelper.parseDateWithoutTimezone(unifiedReport.endDate.toString()),
          ),
        })),
      )

    const liveDataList: LiveData[] = responses.map((response) => {
      const reach = Number(response.data?.reach ?? 0)
      const lifts = Number(response.data?.lifts ?? 0)
      return new LiveData(response.externalId, reach, lifts)
    })

    return liveDataList
  }

  private getYearsFromReport(
    unifiedReport: UnifiedReport,
  ): UnifiedFilterYear[] {
    const years: UnifiedFilterYear[] = []

    const campaigns = unifiedReport.campaigns.map((c) => c.ingestionCampaign)
    const months = campaigns.flatMap((c) => c.months)

    for (const month of months) {
      const yearValue = month.year
      const monthValue = month.month

      let year = years.find((y) => y.year === yearValue)

      if (!year) {
        year = { year: yearValue, months: [] }
        years.push(year)
      }

      if (!year.months.includes(monthValue)) {
        year.months.push(monthValue)
      }
    }

    for (const year of years) {
      year.months.sort((a, b) => b - a)
    }

    years.sort((a, b) => b.year - a.year)

    return years
  }

  private async getUnifiedReport(
    input: FindUnifiedReportBySlugAndHashUseCaseInput,
  ): Promise<UnifiedReport> {
    return await this.unifiedReportRepository.findBySlugAndHash({
      slug: input.slug,
      hash: input.hash,
      period: input.period,
      campaignIds: input.campaignIds,
      platformIds: input.platformIds,
      objectiveIds: input.objectiveIds,
      verticalIds: input.verticalIds,
      clientIds: input.clientIds,
    })
  }

  private async getUnifiedReportForFilters(
    input: FindUnifiedReportBySlugAndHashUseCaseInput,
  ): Promise<UnifiedReport> {
    return await this.unifiedReportRepository.findBySlugAndHash({
      slug: input.slug,
      hash: input.hash,
      period: input.period,
      campaignIds: [],
      platformIds: input.platformIds,
      objectiveIds: input.objectiveIds,
      verticalIds: input.verticalIds,
      clientIds: input.clientIds,
    })
  }

  private uniqueOptions<T extends UnifiedFilterOptionDto>(options: T[]): T[] {
    const map = new Map<unknown, T>()

    for (const opt of options) {
      if (opt && !map.has(opt.id)) {
        map.set(opt.id, opt)
      }
    }

    return [...map.values()]
  }

  private buildChart(
    unifiedReport: UnifiedReport,
    input: FindUnifiedReportBySlugAndHashUseCaseInput,
  ): ChartDto | undefined {
    if (!input.chartType) {
      return undefined
    }

    const filteredReport = this.applyFiltersForChart(unifiedReport, input)

    if (input.chartType === ChartType.PLATFORM) {
      return this.buildChartByGroup(
        filteredReport,
        ChartType.PLATFORM,
        (campaign) => campaign.ingestionCampaign.client.platform?.name,
      )
    } else if (input.chartType === ChartType.OBJECTIVE) {
      return this.buildChartByGroup(
        filteredReport,
        ChartType.OBJECTIVE,
        (campaign) => campaign.ingestionCampaign.objective?.name,
      )
    } else if (input.chartType === ChartType.VERTICAL) {
      return this.buildChartByGroup(
        filteredReport,
        ChartType.VERTICAL,
        (campaign) => campaign.ingestionCampaign.vertical?.name,
      )
    } else if (input.chartType === ChartType.CAMPAIGN) {
      return this.buildChartByGroup(
        filteredReport,
        ChartType.CAMPAIGN,
        (campaign) => campaign.ingestionCampaign?.name,
      )
    }

    return undefined
  }

  private applyFiltersForChart(
    unifiedReport: UnifiedReport,
    input: FindUnifiedReportBySlugAndHashUseCaseInput,
  ): UnifiedReport {
    const filteredReport = structuredClone(unifiedReport)

    const filterConfigs = [
      {
        ids: input.objectiveIds,
        getter: (c: (typeof filteredReport.campaigns)[0]) =>
          c.ingestionCampaign.objective?.id || -1,
      },
      {
        ids: input.verticalIds,
        getter: (c: (typeof filteredReport.campaigns)[0]) =>
          c.ingestionCampaign.vertical?.id || -1,
      },
      {
        ids: input.platformIds,
        getter: (c: (typeof filteredReport.campaigns)[0]) =>
          c.ingestionCampaign.client.platform?.id || -1,
      },
      {
        ids: input.campaignIds,
        getter: (c: (typeof filteredReport.campaigns)[0]) =>
          c.ingestionCampaign.id || -1,
      },
      {
        ids: input.clientIds,
        getter: (c: (typeof filteredReport.campaigns)[0]) =>
          c.ingestionCampaign.client.id || -1,
      },
    ]

    for (const config of filterConfigs) {
      if (config.ids.length > 0) {
        filteredReport.campaigns = filteredReport.campaigns.filter((c) =>
          config.ids.includes(config.getter(c)),
        )
      }
    }

    if (input.period.length > 0) {
      filteredReport.campaigns = filteredReport.campaigns.map((c) => {
        c.ingestionCampaign.months = c.ingestionCampaign.months.filter((m) => {
          const monthStr = m.month.toString().padStart(2, '0')
          const yearStr = m.year.toString()
          const periodFormat = `${yearStr}-${monthStr}`
          return input.period.includes(periodFormat)
        })
        return c
      })
      filteredReport.campaigns = filteredReport.campaigns.filter(
        (c) => c.ingestionCampaign.months.length > 0,
      )
    }

    const parseLocalDate = (dateStr: string): Date => {
      const [year, month, day] = dateStr.split('-').map(Number)
      return new Date(year, month - 1, day)
    }

    const startDate = parseLocalDate(filteredReport.startDate.toString())
    const endDate = parseLocalDate(filteredReport.endDate.toString())
    endDate.setHours(23, 59, 59, 999)

    for (const campaign of filteredReport.campaigns) {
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

    for (const campaign of filteredReport.campaigns) {
      const percentMedia = campaign.ingestionCampaign.mediaPercentage || 100

      for (const month of campaign.ingestionCampaign.months) {
        for (const data of month.data) {
          data.spent = this.calcPercentMedia(data.spent, percentMedia)
        }
      }
    }

    return filteredReport
  }

  private buildChartByGroup(
    unifiedReport: UnifiedReport,
    chartType: ChartType,
    getNameExtractor: (
      campaign: UnifiedReport['campaigns'][0],
    ) => string | undefined,
  ): ChartDto {
    const chartDataMap = new Map<
      string,
      { name: string; month: number; year: number; spent: number }
    >()

    for (const campaign of unifiedReport.campaigns) {
      const groupName = getNameExtractor(campaign)
      if (!groupName) continue

      for (const month of campaign.ingestionCampaign.months) {
        const key = `${groupName}-${month.month}-${month.year}`
        let chartItem = chartDataMap.get(key)

        if (!chartItem) {
          chartItem = {
            name: groupName,
            month: month.month,
            year: month.year,
            spent: 0,
          }
          chartDataMap.set(key, chartItem)
        }

        for (const data of month.data) {
          chartItem.spent += NumberHelper.toNumber(data.spent)
        }
      }
    }

    const chartData: ChartDataItem[] = Array.from(chartDataMap.values()).map(
      (item) => ({
        name: item.name,
        value: item.spent,
        month: item.month,
        year: item.year,
        investimentoTotal: item.spent,
      }),
    )

    return {
      type: chartType,
      data: chartData,
    }
  }

  private calcPercentMedia(value: number, percentMedia: number): number {
    if (percentMedia == 0) {
      return value
    }

    return value / (percentMedia / 100)
  }
}
