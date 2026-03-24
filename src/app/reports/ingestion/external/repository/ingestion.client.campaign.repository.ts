import { Injectable } from '@nestjs/common'
import IIngestionClientCampaignRepository from '../../domain/interfaces/repository/ingestion.client.campaign.repository.interface'
import { InjectRepository } from '@nestjs/typeorm'
import IngestionClientCampaign from '../../domain/entities/Ingestion.client.campaign.entity'
import { FindManyOptions, Repository } from 'typeorm'
import BaseRepository from 'src/app/financial/external/repositories/base.repository'
import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'
import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import FindIngestionCampaignFilters from '../../domain/interfaces/find.ingestion.campaign.interface'
import FieldInSortNotFound from 'src/domain/errors/field.in.sort.not.found'

@Injectable()
export default class IngestionClientCampaignRepository
  extends BaseRepository<IngestionClientCampaign>
  implements IIngestionClientCampaignRepository
{
  constructor(
    @InjectRepository(IngestionClientCampaign)
    protected readonly repository: Repository<IngestionClientCampaign>,
  ) {
    super(repository)
  }

  async findAndFilter(
    input: BaseFindInput<FindIngestionCampaignFilters>,
  ): Promise<BaseFindOutput<IngestionClientCampaign>> {
    const page = Number(input.page) || 1
    const itemsPerPage = Number(input.itemsPerPage) || 50
    const skip = (page - 1) * itemsPerPage

    const clientId = input.filters?.clientId
    if (!clientId) {
      return {
        total: 0,
        page,
        pages: 0,
        itemsPerPage,
        items: [],
      }
    }

    const hasDateFilter = !!(input.filters?.startDate || input.filters?.endDate)
    const startDate = input.filters?.startDate ?? '1970-01-01'
    const endDate = input.filters?.endDate ?? '9999-01-01'
    const monthDataDateExpression =
      "DATE(CONCAT(monthData.year, '-', LPAD(monthData.month, 2, '0'), '-', LPAD(monthData.day, 2, '0')))"

    const orderEntries = this.parseSort(input.sort)

    const idQueryBuilder = this.repository
      .createQueryBuilder('campaign')
      .select('campaign.id', 'campaign_id')
      .leftJoin('campaign.client', 'client')
      .leftJoin('campaign.objective', 'objective')
      .leftJoin('campaign.vertical', 'vertical')
      .where('client.id = :clientId', { clientId: +clientId })
      .andWhere('campaign.deletedAt IS NULL')
      .groupBy('campaign.id')

    if (hasDateFilter) {
      idQueryBuilder.leftJoin('campaign.months', 'month')
      idQueryBuilder.leftJoin('month.data', 'monthData')

      idQueryBuilder.addSelect('COUNT(DISTINCT month.id)', 'monthsCount')
      idQueryBuilder.addSelect(
        `MIN(${monthDataDateExpression})`,
        'campaign_start_date',
      )
      idQueryBuilder.addSelect(
        `MAX(${monthDataDateExpression})`,
        'campaign_end_date',
      )

      idQueryBuilder.andWhere(`${monthDataDateExpression} >= :startDate`, {
        startDate,
      })
      idQueryBuilder.andWhere(`${monthDataDateExpression} <= :endDate`, {
        endDate,
      })

      idQueryBuilder.having(
        `SUM(COALESCE(monthData.impressions, 0)) > 0
          OR SUM(COALESCE(monthData.spent, 0)) > 0
          OR SUM(COALESCE(monthData.clicks, 0)) > 0`,
      )
    } else {
      idQueryBuilder.addSelect('0', 'monthsCount')
    }

    const total = await this.countTotal(idQueryBuilder)

    if (orderEntries.length > 0) {
      orderEntries.forEach(([field, direction], index) => {
        const column = field
        if (index === 0) {
          idQueryBuilder.orderBy(column, direction as 'ASC' | 'DESC')
        } else {
          idQueryBuilder.addOrderBy(column, direction as 'ASC' | 'DESC')
        }
      })
    }

    idQueryBuilder.addOrderBy('monthsCount', 'DESC').addOrderBy('campaign.id', 'ASC')

    const paginatedResults = await idQueryBuilder
      .offset(skip)
      .limit(itemsPerPage)
      .getRawMany()
    const campaignIds = paginatedResults.map((result) => result.campaign_id)

    if (campaignIds.length === 0) {
      return {
        total,
        page,
        pages: Math.ceil(total / itemsPerPage),
        itemsPerPage: itemsPerPage,
        items: [],
      }
    }

    const campaigns = await this.repository
      .createQueryBuilder('campaign')
      .leftJoinAndSelect('campaign.client', 'client')
      .leftJoinAndSelect('campaign.months', 'month')
      .leftJoinAndSelect('campaign.objective', 'objective')
      .leftJoinAndSelect('campaign.vertical', 'vertical')
      .whereInIds(campaignIds)
      .getMany()

    const sortedCampaigns = campaignIds.map((id) =>
      campaigns.find((c) => c.id === id),
    )

    const pages = Math.ceil(total / itemsPerPage)

    return {
      total,
      page,
      pages,
      itemsPerPage: itemsPerPage,
      items: sortedCampaigns,
    }
  }

  private async countTotal(
    queryBuilder: ReturnType<Repository<IngestionClientCampaign>['createQueryBuilder']>,
  ): Promise<number> {
    const raw = await queryBuilder
      .clone()
      .select('campaign.id', 'campaign_id')
      .getRawMany()
    return raw.length
  }

  private parseSort(
    sort?: string,
  ): Array<[string, 'ASC' | 'DESC']> {
    const defaultOrder: Array<[string, 'ASC' | 'DESC']> = [
      ['campaign.lastSync', 'DESC'],
      ['campaign.name', 'ASC'],
    ]

    if (!sort || !sort.trim()) {
      return defaultOrder
    }

    const normalized = sort.trim().toUpperCase()
    if (normalized === 'ASC' || normalized === 'DESC') {
      return [['campaign.lastSync', normalized as 'ASC' | 'DESC']]
    }

    const allowedFields: Record<string, string> = {
      name: 'campaign.name',
      mediaPercentage: 'campaign.mediaPercentage',
      lastSync: 'campaign.lastSync',
      objective: 'objective.name',
      vertical: 'vertical.name',
    }

    const result: Array<[string, 'ASC' | 'DESC']> = []
    for (const part of sort.split(',')) {
      const [rawField, rawDir] = part.split(':')
      const field = rawField?.trim()
      if (!field || !allowedFields[field]) {
        throw new FieldInSortNotFound(field || '')
      }
      const dir = rawDir?.trim()?.toUpperCase()
      result.push([allowedFields[field], dir === 'DESC' ? 'DESC' : 'ASC'])
    }
    return result.length ? result : defaultOrder
  }
  async findAllByIngestionClientId(
    ingestionClientId: number,
  ): Promise<IngestionClientCampaign[]> {
    const campaigns = await this.repository.find({
      where: { client: { id: ingestionClientId } },
      relations: ['objective', 'vertical'],
    })
    return campaigns
  }

  async find(
    options?: FindManyOptions<IngestionClientCampaign>,
  ): Promise<IngestionClientCampaign[]> {
    return await this.repository.find({ ...options })
  }

  async getCampaignsWithMoreThanOneMonth(): Promise<IngestionClientCampaign[]> {
    return this.repository
      .createQueryBuilder('campaign')
      .innerJoin('campaign.months', 'month')
      .groupBy('campaign.id')
      .having('COUNT(month.id) > 1')
      .getMany()
  }

  async getSyncedCampaignCountByClientIds(
    clientIds: number[],
  ): Promise<Map<number, number>> {
    if (clientIds.length === 0) {
      return new Map()
    }
    const rows = await this.repository
      .createQueryBuilder('campaign')
      .innerJoin('campaign.client', 'client')
      .select('client.id', 'clientId')
      .addSelect('COUNT(campaign.id)', 'count')
      .where('client.id IN (:...clientIds)', { clientIds })
      .andWhere('campaign.deletedAt IS NULL')
      .groupBy('client.id')
      .getRawMany<{ clientId: number; count: string }>()
      
    const map = new Map<number, number>()
    for (const row of rows) {
      map.set(Number(row.clientId), Number(row.count))
    }
    return map
  }
}
