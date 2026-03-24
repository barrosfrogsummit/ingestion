import { Campaign } from 'src/domain/entities/campaign.entity'
import { FindManyOptions } from 'typeorm'

export interface ICampaignRepository {
  create(data: Partial<Campaign>): Promise<Campaign>
  get(data: Partial<Campaign>): Promise<Campaign>
  find(data: Partial<Campaign>): Promise<Campaign[]>
  rawFind(data: FindManyOptions<Campaign>): Promise<Campaign[]>
  findAndOrder(
    data: Partial<Campaign> | Partial<Campaign>[],
    orderByField?: string,
    orderByDirection?: string,
    relations?: string[],
  ): Promise<Campaign[]>
  update(data: Partial<Campaign>): Promise<Campaign>
  findAndFilter(
    orderKey: string,
    order: string,
    skip: number,
    take: number,
    name?: string,
    hubspotId?: string,
    platformId?: number,
    objectiveId?: number,
    createByUserId?: number,
    reportUrl?: string,
    clientId?: number,
    typeId?: number,
    startDate?: string,
    endDate?: string,
    status?: number,
    atendimentoCs?: string,
  ): Promise<[Campaign[], number]>
  getFinishedReportsByEndDate(endDate: Date): Promise<Campaign[]>
  countWhere(data: Partial<Campaign>, ): Promise<number>
  countCampaignsCreatedByDate(date: Date, ): Promise<number>
  countRunningReports(): Promise<number>
  countFinishedReports(): Promise<number>
  setCampaignViews(id: number, views: number): Promise<void>

  getDistinctManagerNames(): Promise<string[]>
  getDistinctAtendimentoCsNames(): Promise<string[]>

  getCampaignsEndingToday(): Promise<Campaign[]>
  getCampaignsStartingToday(): Promise<Campaign[]>
  getCampaignsEndingYesterday(): Promise<Campaign[]>
  getCampaignsEndingTomorrow(): Promise<Campaign[]>
  getCampaignsEndingNextWeek(): Promise<Campaign[]>
}
