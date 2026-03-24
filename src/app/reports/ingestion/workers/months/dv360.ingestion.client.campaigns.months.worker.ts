import { Inject, Injectable } from '@nestjs/common'

import Dv360Service from 'src/app/reports/dv360/external/dv360.service'
import { Dv360ServiceToken } from 'src/app/reports/dv360/dv360.tokens'

import IngestionClientCampaign from '../../domain/entities/Ingestion.client.campaign.entity'
import IngestionCampaignMonth from '../../domain/entities/ingestion.campaign.month.entity'

import { IngestionCampaignMonthRepositoryToken, IngestionClientCampaignRepositoryToken } from '../../ingestion.token'
import IIngestionCampaignMonthRepository from '../../domain/interfaces/repository/ingestion.campaign.month.repository.interface'
import IIngestionClientCampaignRepository from '../../domain/interfaces/repository/ingestion.client.campaign.repository.interface'

import IngestionHelper from '../../helper/ingestion.helper'
import BaseIngestionClientCampaignMonthsWorker from './base.ingestion.client.campaigns.months.worker'

@Injectable()
export class Dv360IngestionClientCampaignMonthsWorker extends BaseIngestionClientCampaignMonthsWorker {
  private static readonly MAX_DV360_MONTHS_AGO = 20

  constructor(
    @Inject(Dv360ServiceToken)
    private readonly dv360Service: Dv360Service,

    @Inject(IngestionCampaignMonthRepositoryToken)
    private readonly ingestionCampaignMonthRepository: IIngestionCampaignMonthRepository,

    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly ingestionClientCampaignRepository: IIngestionClientCampaignRepository,
  ) {
    super()
  }

  async syncCampaignsMonths(campaign: IngestionClientCampaign): Promise<void> {
    this.logger.log(
      `Starting campaign months synchronization for campaign ${campaign.externalId} (ID: ${campaign.id})`,
    )

    if (!campaign.externalId) {
      this.logger.warn(
        `Campaign ${campaign.id} has no externalId. Skipping month synchronization.`,
      )
      return
    }

    const { startDate, endDate } = this.buildDateRange()

    this.logger.log(
      `Fetching data for campaign ${campaign.externalId} between ${startDate.toISOString()} and ${endDate.toISOString()}`,
    )

    try {
      const results = await this.dv360Service.getSimpleDailyData(
        campaign.externalId,
        startDate,
        endDate,
      )

      if (!results || results.length === 0) {
        this.logger.warn(`No data found for campaign ${campaign.externalId}`)
        await this.ingestionClientCampaignRepository.update(campaign.id, {
          lastSync: new Date(),
        })
        this.logger.log(`Updated lastSync for campaign ${campaign.externalId} despite no data found`)
        return
      }

      const uniqueMonths = await IngestionHelper.getUniqueMonths(
        results.map((r) => r.date),
      )

      this.logger.log(
        `Found ${uniqueMonths.length} unique months for campaign ${campaign.externalId}.`,
      )

      for (const month of uniqueMonths) {
        await this.processMonth(month, campaign)
      }

      await this.ingestionClientCampaignRepository.update(campaign.id, {
        lastSync: new Date(),
      })
      this.logger.log(`Updated lastSync for campaign ${campaign.externalId} after successful sync`)
    } catch (error) {
      this.logger.error(
        `Error syncing months for campaign ${campaign.externalId} (ID: ${campaign.id}): ${error?.message}`,
        error?.stack,
      )
      throw error
    }
  }

  private buildDateRange(): { startDate: Date; endDate: Date } {
    const endDate = new Date()
    const startDate = new Date(endDate)

    startDate.setMonth(
      endDate.getMonth() -
        Dv360IngestionClientCampaignMonthsWorker.MAX_DV360_MONTHS_AGO,
    )
    startDate.setDate(1)
    startDate.setHours(0, 0, 0, 0)

    return { startDate, endDate }
  }

  private async processMonth(
    month: { year: number; month: number },
    campaign: IngestionClientCampaign,
  ): Promise<void> {
    this.logger.log(
      `Processing month ${month.month}/${month.year} for campaign ${campaign.externalId} (ID: ${campaign.id})...`,
    )

    const alreadyOnDatabase =
      await this.ingestionCampaignMonthRepository.findOne({
        where: {
          year: month.year,
          month: month.month,
          campaign: { id: campaign.id },
        },
      })

    this.logger.log(
      `Month ${month.month}/${month.year} already on database: ${
        alreadyOnDatabase ? 'Yes' : 'No'
      }`,
    )

    if (alreadyOnDatabase) {
      this.logger.log(
        `Skipping month ${month.month}/${month.year} because it already exists in database.`,
      )
      return
    }

    await this.saveNewMonth(month, campaign)
  }

  private async saveNewMonth(
    apiMonth: { year: number; month: number },
    campaign: IngestionClientCampaign,
  ): Promise<void> {
    this.logger.log(
      `Saving new month ${apiMonth.month}/${apiMonth.year} for campaign ${campaign.externalId} (ID: ${campaign.id}) to the database.`,
    )

    const newMonth = new IngestionCampaignMonth()
    newMonth.month = apiMonth.month
    newMonth.year = apiMonth.year
    newMonth.campaign = campaign
    newMonth.lastSync = new Date()

    await this.ingestionCampaignMonthRepository.save([newMonth])

    this.logger.log(
      `Month ${apiMonth.month}/${apiMonth.year} saved successfully for campaign ${campaign.externalId}.`,
    )
  }
}
