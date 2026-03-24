import { Inject, Injectable } from '@nestjs/common'
import Dv360Service, {
  DailyDataRow,
} from 'src/app/reports/dv360/external/dv360.service'
import { Dv360ServiceToken } from 'src/app/reports/dv360/dv360.tokens'
import IngestionClientCampaign from '../../domain/entities/Ingestion.client.campaign.entity'
import IIngestionClientCampaignRepository from '../../domain/interfaces/repository/ingestion.client.campaign.repository.interface'
import {
  IngestionCampaignMonthDataRepositoryToken,
  IngestionCampaignMonthRepositoryToken,
  IngestionClientCampaignRepositoryToken,
} from '../../ingestion.token'
import BaseIngestionClientCampaignDataWorker from './base.ingestion.client.campaigns.data.worker'
import IngestionCampaignMonth from '../../domain/entities/ingestion.campaign.month.entity'
import IngestionCampaignMonthData from '../../domain/entities/ingestion.campaign.month.data.entity'
import IIngestionCampaignMonthDataRepository from '../../domain/interfaces/repository/ingestion.campaign.month.data.repository.interface'
import IIngestionCampaignMonthRepository from '../../domain/interfaces/repository/ingestion.campaign.month.repository.interface'
import { DayEnum } from '../../helper/enums/day.enums'

@Injectable()
export class Dv360IngestionClientCampaignDataWorker extends BaseIngestionClientCampaignDataWorker {
  constructor(
    @Inject(Dv360ServiceToken)
    private readonly dv360Service: Dv360Service,
    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly ingestionClientCampaignRepository: IIngestionClientCampaignRepository,
    @Inject(IngestionCampaignMonthRepositoryToken)
    private readonly ingestionCampaignMonthRepository: IIngestionCampaignMonthRepository,
    @Inject(IngestionCampaignMonthDataRepositoryToken)
    private readonly ingestionCampaignMonthDataRepository: IIngestionCampaignMonthDataRepository,
  ) {
    super()
  }

  async syncCampaignData(campaign: IngestionClientCampaign): Promise<void> {
    this.logger.log(
      `[Campaign ${campaign.externalId}] Total months available: ${campaign.months?.length ?? 0}`,
    )

    for (const month of campaign.months) {
      this.logger.log(
        `[Campaign ${campaign.externalId}] Month ${month.year}-${month.month}: lastSync=${month.lastSync ? month.lastSync.toISOString() : 'NULL'}`,
      )
    }

    let monthsToSync = campaign.months.filter((x) => x.lastSync === null)
    this.logger.log(
      `[Campaign ${campaign.externalId}] Months with lastSync=NULL: ${monthsToSync.length}`,
    )

    const monthsToResync = this.getMonthsToResync(campaign, new Date())
    this.logger.log(
      `[Campaign ${campaign.externalId}] Months to resync: ${monthsToResync.length}`,
    )

    if (monthsToResync.length > 0) {
      const idsToDelete = monthsToResync.map((month) => month.id)
      this.logger.log(
        `[Campaign ${campaign.externalId}] Deleting old data from month IDs: ${idsToDelete.join(', ')}`,
      )
      await this.deleteDailyDateByMonthIds(idsToDelete)

      const finalMonthsToSync = [...monthsToSync]
      for (const month of monthsToResync) {
        if (!finalMonthsToSync.some((m) => m.id === month.id)) {
          finalMonthsToSync.push(month)
        }
      }
      monthsToSync = finalMonthsToSync
    }

    if (monthsToSync.length === 0) {
      this.logger.log(
        `[Campaign ${campaign.externalId}] No months to sync or resync. All months already have lastSync filled.`,
      )
      return
    }

    this.logger.log(
      `[Campaign ${campaign.externalId}] Starting sync for ${monthsToSync.length} months`,
    )
    for (const month of monthsToSync) {
      this.logger.log(
        `Syncing month ${month.year}-${month.month} for campaign ${campaign.externalId}`,
      )

      await this.syncMonth(campaign, month)

      this.logger.log(`Waiting 30 seconds before next month...`)
      await new Promise((resolve) => setTimeout(resolve, 30_000))
    }

    if (monthsToSync.length > 0) {
      this.logger.log(
        `Finished syncing ${monthsToSync.length} months for campaign ${campaign.externalId}`,
      )
      await this.ingestionClientCampaignRepository.update(campaign.id, {
        lastSync: new Date(),
      })
    }
  }

  private async syncMonth(
    campaign: IngestionClientCampaign,
    ingestionCampaignMonth: IngestionCampaignMonth,
  ) {
    const { month, year } = ingestionCampaignMonth

    const firstDay = new Date(year, month - 1, 1)
    const lastDay = new Date(year, month, 0)

    this.logger.log(
      `[Campaign ${campaign.externalId}] Fetching data from DV360 API for ${year}-${month} (${firstDay.toISOString()} to ${lastDay.toISOString()})`,
    )

    const dataList = await this.dv360Service.getSimpleDailyData(
      campaign.externalId,
      firstDay,
      lastDay,
    )

    this.logger.log(
      `[Campaign ${campaign.externalId}] Received ${dataList.length} daily records from DV360 API`,
    )

    await this.saveMonthData(dataList, ingestionCampaignMonth)
    await this.updateLastSync(ingestionCampaignMonth)

    this.logger.log(
      `[Campaign ${campaign.externalId}] Successfully synced month ${year}-${month}`,
    )
  }

  private async saveMonthData(
    dataList: DailyDataRow[],
    ingestionCampaignMonth: IngestionCampaignMonth,
  ): Promise<void> {
    this.logger.log(
      `=== saveMonthData START for campaignMonthId=${ingestionCampaignMonth.id} ===`,
    )

    if (!dataList || dataList.length === 0) {
      this.logger.warn(
        `No data to save for campaignMonthId=${ingestionCampaignMonth.id}`,
      )
      return
    }

    const existingData = await this.getExistingMonthData(ingestionCampaignMonth.id)
    const existingDataMap = new Map(
      existingData.map((d) => [`${d.day}-${d.month}-${d.year}`, d]),
    )

    this.logger.log(
      `Found ${existingData.length} existing records. Preparing to upsert ${dataList.length} daily records for campaignMonthId=${ingestionCampaignMonth.id}`,
    )

    const monthsToSave: IngestionCampaignMonthData[] = []

    for (const data of dataList) {
      const row = data as unknown as Record<string, string>
      const parsedDate = this.parseDv360Date(row.date)
      if (!parsedDate) {
        this.logger.warn(`Could not parse date: ${row.date}`)
        continue
      }

      const { day, month, year } = parsedDate
      const key = `${day}-${month}-${year}`

      const existingEntity = existingDataMap.get(key)
      const entity = existingEntity || new IngestionCampaignMonthData()

      entity.day = day
      entity.month = month
      entity.year = year
      entity.campaignMonth = ingestionCampaignMonth
      entity.impressions = this.parseIntOrZero(row['Impressions'])
      entity.clicks = this.parseIntOrZero(row['Clicks'])
      entity.spent = this.parseFloatOrZero(row['Revenue (Adv Currency)'])

      monthsToSave.push(entity)

      this.logger.debug(
        `${existingEntity ? 'Updating' : 'Creating'} entity -> day=${entity.day}, month=${entity.month}, year=${entity.year}, clicks=${entity.clicks}, impressions=${entity.impressions}, spent=${entity.spent}`,
      )
    }

    await this.ingestionCampaignMonthDataRepository.save(monthsToSave)

    this.logger.log(
      `Successfully upserted ${monthsToSave.length} records for campaignMonthId=${ingestionCampaignMonth.id}`,
    )
    this.logger.log(
      `=== saveMonthData END for campaignMonthId=${ingestionCampaignMonth.id} ===`,
    )
  }

  private parseDv360Date(dateStr: string): { day: number; month: number; year: number } | null {
    if (!dateStr) return null
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return null
    return {
      day: date.getDate(),
      month: date.getMonth() + 1,
      year: date.getFullYear(),
    }
  }

  private parseIntOrZero(value: string | undefined): number {
    const parsed = parseInt(value, 10)
    return isNaN(parsed) ? 0 : parsed
  }

  private parseFloatOrZero(value: string | undefined): number {
    const parsed = parseFloat(value)
    return isNaN(parsed) ? 0 : parsed
  }

  private async updateLastSync(
    ingestionCampaignMonth: IngestionCampaignMonth,
  ): Promise<void> {
    ingestionCampaignMonth.lastSync = new Date()
    await this.ingestionCampaignMonthRepository.update(
      ingestionCampaignMonth.id,
      ingestionCampaignMonth,
    )
  }

  private async getExistingMonthData(monthId: number): Promise<IngestionCampaignMonthData[]> {
    return await this.ingestionCampaignMonthDataRepository.find({
      where: {
        campaignMonth: { id: monthId },
      },
    })
  }

  private async deleteDailyDateByMonthIds(
    idsToDelete: number[],
  ): Promise<void> {
    if (idsToDelete.length > 0) {
      this.logger.log(
        `Apagando dados diários dos meses com IDs: ${idsToDelete.join(', ')}`,
      )

      await this.ingestionCampaignMonthRepository.deleteByCampaignMonthIds(
        idsToDelete,
      )
    }
  }

  private getMonthsToResync(
    campaign: IngestionClientCampaign,
    today: Date,
  ): IngestionCampaignMonth[] {
    const monthsToResync: IngestionCampaignMonth[] = []
    const currentDay = today.getDate()
    const currentMonth = today.getMonth()
    const currentYear = today.getFullYear()

    const currentMonthCampaign = campaign.months.find(
      (month) =>
        month.year === currentYear &&
        month.month === currentMonth + 1 &&
        month.lastSync !== null,
    )
    if (currentMonthCampaign) {
      this.logger.log(
        `[RE-SYNC] Forçando resincronização do mês atual (${currentYear}-${currentMonth + 1}) para a campanha ${campaign.externalId}.`,
      )
      monthsToResync.push(currentMonthCampaign)
    }

    if (
      currentDay >= DayEnum.MIN_DAY_TO_RESYNC_LAST_MONTH &&
      currentDay <= DayEnum.MAX_DAY_TO_RESYNC_LAST_MONTH
    ) {
      const previousMonthDate = new Date(today)
      previousMonthDate.setMonth(today.getMonth() - 1)
      const previousMonth = previousMonthDate.getMonth()
      const previousMonthYear = previousMonthDate.getFullYear()

      const previousMonthCampaign = campaign.months.find(
        (month) =>
          month.year === previousMonthYear &&
          month.month === previousMonth + 1 &&
          month.lastSync !== null,
      )
      if (previousMonthCampaign) {
        this.logger.log(
          `[RE-SYNC] Início do mês: Forçando resincronização do mês anterior (${previousMonthYear}-${previousMonth + 1}) para a campanha ${campaign.externalId}.`,
        )
        monthsToResync.push(previousMonthCampaign)
      }
    }
    return monthsToResync
  }
}
