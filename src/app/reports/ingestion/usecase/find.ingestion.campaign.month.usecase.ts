import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import {
  IngestionCampaignMonthRepositoryToken,
  IngestionClientCampaignRepositoryToken,
} from '../ingestion.token'
import FindIngestionCampaignMonthUseCaseInput from './dto/input/find.ingestion.campaign.month.usecase.input'
import FindIngestionCampaignMonthUseCaseOutput from './dto/output/find.ingestion.campaign.month.usecase.output'
import IIngestionCampaignMonthRepository from '../domain/interfaces/repository/ingestion.campaign.month.repository.interface'
import CampaiongWithIdNotFoundForClientError from 'src/domain/errors/campaign.not.found.for.client.error'
import IIngestionClientCampaignRepository from '../domain/interfaces/repository/ingestion.client.campaign.repository.interface'

@Injectable()
export default class FindIngestionCampaignMonthUseCase
  implements
    IUseCase<
      FindIngestionCampaignMonthUseCaseInput,
      FindIngestionCampaignMonthUseCaseOutput
    >
{
  private readonly logger = new Logger(FindIngestionCampaignMonthUseCase.name)

  constructor(
    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly ingestionClientRepositoryCampaign: IIngestionClientCampaignRepository,
    @Inject(IngestionCampaignMonthRepositoryToken)
    private readonly ingestionCampaignMonthRepository: IIngestionCampaignMonthRepository,
  ) {}

  async run(
    input: FindIngestionCampaignMonthUseCaseInput,
  ): Promise<FindIngestionCampaignMonthUseCaseOutput> {
    this.logger.log(
      'Running FindIngestionCampaignMonthUseCase with input: ' +
        JSON.stringify(input),
    )

    const ingestionCampaign =
      await this.ingestionClientRepositoryCampaign.findOne({
        where: { id: input.campaignId, client: { id: input.clientId } },
      })

    if (!ingestionCampaign) {
      this.logger.warn(`Client with ID ${input.campaignId} not found.`)
      throw new CampaiongWithIdNotFoundForClientError(
        input.campaignId,
        input.clientId,
      )
    }

    const page = Number(input.page) || 1
    const itemsPerPage = Number(input.itemsPerPage) || 50
    const skip = (page - 1) * itemsPerPage

    const order = this.parseSort(input.sort)

    const [items, total] = await this.ingestionCampaignMonthRepository.findAndCount({
      where: { campaign: { id: ingestionCampaign.id } },
      order,
      skip,
      take: itemsPerPage,
    })

    this.logger.log(
      `Found ${items.length} months for campaign ID ${input.campaignId}.`,
    )
    return new FindIngestionCampaignMonthUseCaseOutput({
      total,
      page,
      itemsPerPage,
      pages: Math.ceil(total / itemsPerPage),
      items,
    })
  }

  private parseSort(
    sort?: string,
  ): Record<string, 'ASC' | 'DESC'> {
    const allowed = new Set(['year', 'month', 'lastSync'])
    const defaultOrder: Record<string, 'ASC' | 'DESC'> = {
      year: 'DESC',
      month: 'DESC',
      lastSync: 'DESC',
    }

    if (!sort?.trim()) {
      return defaultOrder
    }

    const normalized = sort.trim().toUpperCase()
    if (normalized === 'ASC' || normalized === 'DESC') {
      return { year: normalized }
    }

    const order: Record<string, 'ASC' | 'DESC'> = {}
    for (const part of sort.split(',')) {
      const [rawField, rawDir] = part.split(':')
      const field = rawField?.trim()
      if (!field || !allowed.has(field)) {
        return defaultOrder
      }
      const dir = rawDir?.trim()?.toUpperCase()
      order[field] = dir === 'DESC' ? 'DESC' : 'ASC'
    }
    return Object.keys(order).length ? order : defaultOrder
  }
}
