import { Injectable } from '@nestjs/common'
import UnifiedReport from '../../domain/entity/unified.report.entity'
import IUnifiedReportRepository from '../../domain/interface/repository/unified.report.repository.interface'
import BaseRepository from 'src/app/financial/external/repositories/base.repository'
import { InjectRepository } from '@nestjs/typeorm'
import { ILike, Like, Repository } from 'typeorm'
import { createOrderOptions } from 'src/app/helpers/filter.sort.helper'
import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'

import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import ListUnifiedReportFiltersInterface from '../../domain/interface/list.unified.report.filters.interface'
import FindUnifiedReportBySlugAndHashUseCaseInput from '../../usecase/dto/input/find.unified.report.by.slug.and.hash.usecase.input'
import ReportHelper from 'src/helpers/report.helper'
import { UnifiedReportStatus } from '../../usecase/enums/unified.report.status.enum'

@Injectable()
export default class UnifiedReportRepository
  extends BaseRepository<UnifiedReport>
  implements IUnifiedReportRepository
{
  constructor(
    @InjectRepository(UnifiedReport)
    protected readonly repository: Repository<UnifiedReport>,
  ) {
    super(repository)
  }

  async findOneByIdWithRelations(id: string): Promise<UnifiedReport | null> {
    const queryBuilder = this.repository.createQueryBuilder('unifiedReport')

    queryBuilder.leftJoinAndSelect('unifiedReport.campaigns', 'unifiedCampaign')
    queryBuilder
      .leftJoinAndSelect(
        'unifiedCampaign.ingestionCampaign',
        'ingestionCampaign',
      )
      .leftJoinAndSelect('unifiedReport.settings', 'unifiedSetting')
      .leftJoinAndSelect(
        'unifiedSetting.settings',
        'UnifiedReportDefaultSetting',
      )
    queryBuilder.leftJoinAndSelect('ingestionCampaign.objective', 'objective')
    queryBuilder.leftJoinAndSelect('ingestionCampaign.vertical', 'vertical')
    queryBuilder.leftJoinAndSelect(
      'ingestionCampaign.client',
      'ingestionClient',
    )
    queryBuilder.leftJoinAndSelect('ingestionClient.platform', 'platform')

    queryBuilder.where('unifiedReport.id = :id', { id })
    queryBuilder.andWhere('unifiedReport.deletedAt IS NULL')

    return queryBuilder.getOne()
  }
  async findAndFilter(
    input: BaseFindInput<ListUnifiedReportFiltersInterface>,
  ): Promise<BaseFindOutput<UnifiedReport>> {
    const { sort, page = 1, itemsPerPage = 20, filters } = input
    const {
      startDate,
      endDate,
      name,
      platformIds,
      clientIds,
      reportUrl,
      statusIds,
      campaignIds,
    } = filters ?? {}

    const skip = (page - 1) * itemsPerPage

    const queryBuilder = this.repository.createQueryBuilder('unifiedReport')

    queryBuilder.leftJoinAndSelect('unifiedReport.campaigns', 'unifiedCampaign')

    queryBuilder
      .leftJoinAndSelect(
        'unifiedCampaign.ingestionCampaign',
        'ingestionCampaign',
      )
      .leftJoinAndSelect('unifiedReport.settings', 'unifiedSetting')
      .leftJoinAndSelect(
        'unifiedSetting.settings',
        'UnifiedReportDefaultSetting',
      )

    queryBuilder.leftJoinAndSelect(
      'ingestionCampaign.client',
      'ingestionClient',
    )

    queryBuilder.leftJoinAndSelect('ingestionClient.platform', 'platform')

    queryBuilder.where('unifiedReport.deletedAt IS NULL')
    if (name) {
      queryBuilder.andWhere({
        name: ILike(`%${name}%`),
      })
    }

    if (startDate && !isNaN(new Date(startDate).getTime())) {
      queryBuilder.andWhere('unifiedReport.startDate >= :startDate', {
        startDate,
      })
    }

    if (endDate && !isNaN(new Date(endDate).getTime())) {
      queryBuilder.andWhere('unifiedReport.endDate <= :endDate', { endDate })
    }

    if (platformIds && platformIds.length > 0) {
      queryBuilder.andWhere('platform.id IN (:...platformIds)', {
        platformIds,
      })
    }

    if (clientIds && clientIds.length > 0) {
      queryBuilder.andWhere('ingestionClient.id IN (:...clientIds)', {
        clientIds,
      })
    }

    if (campaignIds && campaignIds.length > 0) {
      queryBuilder.andWhere('unifiedCampaign.campaignId IN (:...campaignIds)', {
        campaignIds,
      })
    }

    if (reportUrl) {
      if (statusIds && statusIds.length > 0) {
        const now = new Date()
        queryBuilder.andWhere((qb) => {
          const expressions: string[] = []
          const parameters: Record<string, Date> = {}

          if (statusIds.includes(UnifiedReportStatus.NOT_STARTED)) {
            expressions.push('unifiedReport.startDate > :currentDate')
            parameters.currentDate = now
          }

          if (statusIds.includes(UnifiedReportStatus.IN_PROGRESS)) {
            expressions.push(
              '(unifiedReport.startDate <= :currentDateInProgress AND unifiedReport.endDate >= :currentDateInProgress)',
            )
            parameters.currentDateInProgress = now
          }

          if (statusIds.includes(UnifiedReportStatus.FINISHED)) {
            expressions.push('unifiedReport.endDate < :currentDateFinished')
            parameters.currentDateFinished = now
          }

          if (expressions.length === 0) {
            return
          }

          qb.andWhere(`(${expressions.join(' OR ')})`, parameters)
        })
      }
      const trimmedUrl = reportUrl.trim()
      const reportHash = ReportHelper.getReportHashByUrl(trimmedUrl)
      const segments = trimmedUrl.split('/').filter((segment) => segment !== '')
      const reportSlug =
        segments.length >= 2 ? segments[segments.length - 2] : undefined

      if (reportSlug) {
        queryBuilder.andWhere('unifiedReport.url = :reportSlug', {
          reportSlug,
        })
      }

      if (reportHash) {
        queryBuilder.andWhere('unifiedReport.hash LIKE :reportHash', {
          reportHash: `%${reportHash}%`,
        })
      }
    }

    const order = createOrderOptions<UnifiedReport>(sort, this.repository, {
      createdAt: 'DESC',
    })
    for (const key in order) {
      queryBuilder.addOrderBy(`unifiedReport.${key}`, order[key])
    }

    queryBuilder.skip(skip).take(itemsPerPage)

    const [items, total] = await queryBuilder.getManyAndCount()

    const pages = Math.ceil(total / itemsPerPage)
    return {
      total,
      page,
      pages,
      itemsPerPage: itemsPerPage,
      items,
    }
  }

  async findBySlugAndHash(
    input: FindUnifiedReportBySlugAndHashUseCaseInput,
  ): Promise<UnifiedReport | null> {
    const {
      slug,
      hash,
      period,
      campaignIds,
      platformIds,
      objectiveIds,
      verticalIds,
      clientIds,
    } = input

    const baseReportRange = await this.repository
      .createQueryBuilder('reportRange')
      .select([
        'reportRange.id',
        'reportRange.startDate',
        'reportRange.endDate',
      ])
      .where(
        'reportRange.url = :slug AND reportRange.hash = :hash AND reportRange.deletedAt IS NULL',
        { slug, hash },
      )
      .getOne()

    if (!baseReportRange) {
      return null
    }

    const normalizedPlatformIds = this.normalizeIdArray(platformIds)
    const normalizedClientIds = this.normalizeIdArray(clientIds)
    const normalizedCampaignIds = this.normalizeIdArray(campaignIds)
    const normalizedObjectiveIds = this.normalizeIdArray(objectiveIds)
    const normalizedVerticalIds = this.normalizeIdArray(verticalIds)
    const normalizedDates = this.normalizeDates(period)
    const rangeDates = this.normalizeDatesFromRange(
      baseReportRange.startDate,
      baseReportRange.endDate,
    )
    const shouldFilterByDate = this.shouldApplyDateFilter(
      normalizedDates,
      rangeDates,
    )
    const appliedDateFilters = shouldFilterByDate ? normalizedDates : undefined

    const effectiveDateFilters =
      (appliedDateFilters && Object.keys(appliedDateFilters).length > 0
        ? appliedDateFilters
        : rangeDates) ?? undefined

    const { condition: monthJoinCondition, params: monthJoinParams } =
      this.buildMonthJoinCondition(effectiveDateFilters)

    const queryBuilder = this.repository.createQueryBuilder('unifiedReport')

    queryBuilder
      .leftJoinAndSelect('unifiedReport.campaigns', 'unifiedCampaign')
      .leftJoinAndSelect('unifiedReport.settings', 'unifiedSetting')
      .leftJoinAndSelect(
        'unifiedSetting.settings',
        'UnifiedReportDefaultSetting',
      )
      .leftJoinAndSelect(
        'unifiedCampaign.ingestionCampaign',
        'ingestionCampaign',
      )
      .leftJoinAndSelect(
        'ingestionCampaign.months',
        'months',
        monthJoinCondition,
        monthJoinParams,
      )
      .leftJoinAndSelect('months.data', 'data')
      .leftJoinAndSelect('ingestionCampaign.client', 'ingestionClient')
      .leftJoinAndSelect('ingestionClient.platform', 'platform')
      .leftJoinAndSelect('ingestionCampaign.objective', 'objective')
      .leftJoinAndSelect('ingestionCampaign.vertical', 'vertical')
      .leftJoinAndSelect(
        'unifiedCampaign.objective',
        'unifiedCampaignObjective',
      )

    queryBuilder.where(
      'unifiedReport.id = :reportId AND unifiedReport.deletedAt IS NULL',
      { reportId: baseReportRange.id },
    )

    const unifiedReport = await queryBuilder.getOne()

    if (!unifiedReport) {
      return null
    }

    const shouldFilterMonths =
      effectiveDateFilters && Object.keys(effectiveDateFilters).length > 0

    if (unifiedReport.campaigns) {
      unifiedReport.campaigns = unifiedReport.campaigns.filter((campaign) => {
        if (shouldFilterMonths) {
          const months = campaign.ingestionCampaign?.months ?? []

          const filteredMonths = months.filter((month) => {
            const yearKey = String(month.year)
            const allowedMonths = effectiveDateFilters?.[yearKey]

            if (!allowedMonths || allowedMonths.length === 0) {
              return false
            }

            const currentMonth = this.normalizeMonthValue(Number(month.month))
            return allowedMonths.includes(currentMonth)
          })

          if (campaign.ingestionCampaign) {
            campaign.ingestionCampaign.months = filteredMonths
          }

          if (filteredMonths.length === 0) {
            return false
          }
        }

        if (normalizedPlatformIds.length > 0) {
          const platformIdValue =
            campaign.ingestionCampaign?.client?.platform?.id ?? null
          const platformId = platformIdValue ? Number(platformIdValue) : null

          if (
            platformId === null ||
            Number.isNaN(platformId) ||
            !normalizedPlatformIds.includes(platformId)
          ) {
            return false
          }
        }

        if (normalizedClientIds.length > 0) {
          const clientIdValue = campaign.ingestionCampaign?.client?.id ?? null
          const clientId = clientIdValue ? Number(clientIdValue) : null

          if (
            clientId === null ||
            Number.isNaN(clientId) ||
            !normalizedClientIds.includes(clientId)
          ) {
            return false
          }
        }

        if (normalizedCampaignIds.length > 0) {
          const campaignIdValue = campaign.ingestionCampaign?.id ?? null
          const campaignId = campaignIdValue ? Number(campaignIdValue) : null
          if (
            campaignId === null ||
            Number.isNaN(campaignId) ||
            !normalizedCampaignIds.includes(campaignId)
          ) {
            return false
          }
        }

        if (normalizedObjectiveIds.length > 0) {
          const objectiveId =
            campaign.ingestionCampaign?.objective?.id ?? campaign.objective?.id

          const objectiveIdNumber = objectiveId ? Number(objectiveId) : null
          const isMatch =
            objectiveIdNumber !== null &&
            !Number.isNaN(objectiveIdNumber) &&
            normalizedObjectiveIds.includes(objectiveIdNumber)

          if (!isMatch) {
            return false
          }
        }

        if (normalizedVerticalIds.length > 0) {
          const verticalIdValue =
            campaign.ingestionCampaign?.vertical?.id ?? null
          const verticalId = verticalIdValue ? Number(verticalIdValue) : null

          if (
            verticalId === null ||
            Number.isNaN(verticalId) ||
            !normalizedVerticalIds.includes(verticalId)
          ) {
            return false
          }
        }

        return true
      })
    }

    return unifiedReport
  }

  private normalizeDates(
    period?: string | string[],
  ): Record<string, number[]> | undefined {
    if (!period) {
      return undefined
    }

    const periodValue = Array.isArray(period)
      ? period.join(',')
      : String(period)
    const tokens = periodValue
      .split(',')
      .map((token) => token.trim())
      .filter((token) => token !== '')

    if (tokens.length === 0) {
      return undefined
    }

    const dateMap: Record<string, { months: Set<number>; hasAll: boolean }> = {}

    for (const token of tokens) {
      const parsedToken = this.parsePeriodToken(token)
      if (!parsedToken) {
        continue
      }

      const { year, month } = parsedToken

      if (!dateMap[year]) {
        dateMap[year] = {
          months: new Set<number>(),
          hasAll: false,
        }
      }

      if (month === 'all') {
        dateMap[year].hasAll = true
        continue
      }

      const monthNum = Number(month)
      if (Number.isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
        continue
      }

      dateMap[year].months.add(monthNum)
    }

    const normalized: Record<string, number[]> = {}

    for (const [year, bucket] of Object.entries(dateMap)) {
      if (bucket.months.size > 0) {
        normalized[year] = Array.from(bucket.months).sort((a, b) => a - b)
        continue
      }

      if (bucket.hasAll) {
        normalized[year] = Array.from({ length: 12 }, (_, index) => index + 1)
      }
    }

    return Object.keys(normalized).length > 0
      ? this.includeLegacyZeroBasedMonths(normalized)
      : undefined
  }

  private normalizeDatesFromRange(
    startDate?: Date | string | null,
    endDate?: Date | string | null,
  ): Record<string, number[]> | undefined {
    if (!startDate || !endDate) {
      return undefined
    }

    const start = new Date(startDate)
    const end = new Date(endDate)

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return undefined
    }

    if (start.getTime() > end.getTime()) {
      return undefined
    }

    const date = new Date(
      Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1),
    )
    const limit = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 1))
    const dateMap: Record<string, number[]> = {}

    while (date.getTime() <= limit.getTime()) {
      const year = String(date.getUTCFullYear())
      const month = date.getUTCMonth() + 1

      if (!dateMap[year]) {
        dateMap[year] = []
      }

      dateMap[year].push(month)
      date.setUTCMonth(date.getUTCMonth() + 1)
    }

    return Object.keys(dateMap).length > 0
      ? this.includeLegacyZeroBasedMonths(dateMap)
      : undefined
  }

  private shouldApplyDateFilter(
    provided?: Record<string, number[]>,
    baseRange?: Record<string, number[]>,
  ): provided is Record<string, number[]> {
    if (!provided || Object.keys(provided).length === 0) {
      return false
    }

    if (!baseRange || Object.keys(baseRange).length === 0) {
      return true
    }

    return !this.isSupersetOfRange(provided, baseRange)
  }

  private isSupersetOfRange(
    candidate: Record<string, number[]>,
    target: Record<string, number[]>,
  ): boolean {
    for (const [year, targetMonths] of Object.entries(target)) {
      const candidateMonths = candidate[year]
      if (!candidateMonths || candidateMonths.length === 0) {
        return false
      }

      const candidateSet = new Set(candidateMonths)
      for (const month of new Set(targetMonths)) {
        if (!candidateSet.has(month)) {
          return false
        }
      }
    }

    return true
  }

  private buildMonthJoinCondition(normalizedDates?: Record<string, number[]>): {
    condition: string
    params: Record<string, any>
  } {
    if (!normalizedDates || Object.keys(normalizedDates).length === 0) {
      return { condition: '1=1', params: {} }
    }

    const expressions: string[] = []
    const params: Record<string, any> = {}
    let paramIndex = 0

    for (const [year, months] of Object.entries(normalizedDates)) {
      if (!months || months.length === 0) {
        continue
      }

      const yearParam = `year_${paramIndex}`
      const exactMonthsParam = `months_exact_${paramIndex}`
      const zeroBasedMonthsParam = `months_zero_${paramIndex}`

      const zeroBasedMonths = Array.from(
        new Set(
          months
            .map((month) => month - 1)
            .filter((value) => value >= 0 && value <= 11),
        ),
      )

      let monthCondition = `months.month IN (:...${exactMonthsParam})`

      params[exactMonthsParam] = months

      if (zeroBasedMonths.length > 0) {
        monthCondition = `(${monthCondition} OR months.month IN (:...${zeroBasedMonthsParam}))`
        params[zeroBasedMonthsParam] = zeroBasedMonths
      }

      expressions.push(`(months.year = :${yearParam} AND ${monthCondition})`)

      params[yearParam] = Number(year)
      paramIndex++
    }

    return {
      condition: expressions.length > 0 ? expressions.join(' OR ') : '1=1',
      params,
    }
  }

  private includeLegacyZeroBasedMonths(
    source: Record<string, number[]>,
  ): Record<string, number[]> {
    const result: Record<string, number[]> = {}

    for (const [year, months] of Object.entries(source)) {
      const monthSet = new Set<number>()
      for (const m of months) {
        monthSet.add(this.normalizeMonthValue(m))
      }
      result[year] = Array.from(monthSet).filter(
        (value) => value >= 1 && value <= 12,
      )
    }
    return result
  }

  private normalizeMonthValue(month: number): number {
    if (month >= 0 && month <= 11) {
      return month + 1
    }
    return month
  }

  private normalizeIdArray(
    ids?: number[] | string | string[] | undefined,
  ): number[] {
    if (!ids) {
      return []
    }

    if (Array.isArray(ids)) {
      if (ids.length === 0) {
        return []
      }

      const normalized = ids
        .map((value) => {
          if (value === null || value === undefined) {
            return NaN
          }
          if (typeof value === 'string') {
            const trimmed = value.trim()
            if (trimmed === '') {
              return NaN
            }
            return Number(trimmed)
          }
          return Number(value)
        })
        .filter((value) => Number.isInteger(value) && !Number.isNaN(value))

      return normalized
    }

    if (typeof ids === 'string') {
      if (ids.trim() === '') {
        return []
      }
      const parsed = ids.split(',').map((value) => Number(value.trim()))
      return parsed.filter(
        (value) => Number.isInteger(value) && !Number.isNaN(value),
      )
    }

    if (typeof ids === 'number') {
      return Number.isInteger(ids) && !Number.isNaN(ids) ? [ids] : []
    }

    return []
  }

  private parsePeriodToken(
    token: string,
  ): { year: string; month: string } | null {
    if (!token) {
      return null
    }

    const match = token.match(/^(?<year>\d{4})-(?<month>all|0?[1-9]|1[0-2])$/i)

    if (!match || !match.groups) {
      return null
    }

    const year = match.groups.year
    const month = match.groups.month.toLowerCase()

    return { year, month }
  }
}
