import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { CronSchedule } from 'src/app/config/cron/cron.schedule'
import { SqsService } from '@ssut/nestjs-sqs'

import IngestionClient from '../../domain/entities/Ingestion.client.entity'
import IngestionClientCampaign from '../../domain/entities/Ingestion.client.campaign.entity'

import {
  IngestionClientCampaignRepositoryToken,
  IngestionClientRepositoryToken,
} from '../../ingestion.token'
import { IngestionCampaignMonthsDispatcherToken } from '../../../unified/unified.report.token'
import IIngestionClientRepository from '../../domain/interfaces/repository/ingestion.client.repository.interface'
import IIngestionClientCampaignRepository from '../../domain/interfaces/repository/ingestion.client.campaign.repository.interface'
import IngestionCampaignMonthsDispatcher from '../../dispatcher/ingestion.campaign.months.dispatcher'
import { SqsQueueName } from 'src/app/config/sqs/sqs.queue.enum'
import { PlatformEnum } from 'src/domain/enums/platforms.enum'

@Injectable()
export default class SyncIngestionClientCampaignMonthsWorkerOrchestrator
  implements OnModuleInit
{
  private readonly logger = new Logger(
    SyncIngestionClientCampaignMonthsWorkerOrchestrator.name,
  )

  constructor(
    @Inject(IngestionClientRepositoryToken)
    private readonly ingestionClientRepository: IIngestionClientRepository,

    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly ingestionClientCampaignRepository: IIngestionClientCampaignRepository,

    @Inject(IngestionCampaignMonthsDispatcherToken)
    private readonly ingestionCampaignMonthsDispatcher: IngestionCampaignMonthsDispatcher,

    private readonly sqsService: SqsService,
  ) {}

  async onModuleInit() {
    const isDebug = false// Set to true to enable debug run on startup
    this.logger.log('SyncIngestionClientCampaignMonthsWorkerOrchestrator initialized')
    if (isDebug) {
      setTimeout(async () => {
        this.run()
      }, 5_000)
    }
  }

  @Cron(CronSchedule.SYNC_INGESTION_CAMPAIGN_MONTHS.expression, { name: CronSchedule.SYNC_INGESTION_CAMPAIGN_MONTHS.name })
  async run(): Promise<void> {
    const startTime = Date.now()
    this.logger.log(
      '=== SyncIngestionClientCampaignMonthsWorkerOrchestrator START ===',
    )

    try {
      const clients = await this.getAllClients()
      if (!clients.length) {
        this.logger.warn('No clients found. Skipping campaign month sync.')
        this.logDuration(startTime, 'END (no clients)')
        return
      }

      for (const client of clients) {
        this.logger.log(
          `Processing client: ${client.clientName} (ID: ${client.id})`,
        )

        const campaigns = await this.getAllCampaignsByClientId(client.id)
        if (!campaigns.length) {
          this.logger.log(
            `No campaigns found for client ${client.clientName} (ID: ${client.id}). Skipping.`,
          )
          continue
        }

        this.logger.log(
          `Found ${campaigns.length} campaigns for client ${client.clientName} (ID: ${client.id})`,
        )

        for (const campaign of campaigns) {
          await this.processCampaign(campaign, client.clientName)
        }
      }

      this.logDuration(startTime, 'END')
    } catch (error) {
      this.logger.error(
        'SyncIngestionClientCampaignMonthsWorkerOrchestrator FAILED',
        error.stack,
      )
      this.logDuration(startTime, 'FAILED')
      throw error
    }
  }

  private async getAllClients(): Promise<IngestionClient[]> {
    try {
      const allClients = await this.ingestionClientRepository.findAll()
      this.logger.log(`${allClients.length} clients found.`)
      return allClients
    } catch (error) {
      this.logger.error(
        `Failed to fetch clients: ${error.message}`,
        error.stack,
      )
      return []
    }
  }

  private async getAllCampaignsByClientId(
    clientId: number,
  ): Promise<IngestionClientCampaign[]> {
    try {
      const campaigns = await this.ingestionClientCampaignRepository.find({
        where: { client: { id: clientId } },
        relations: ['client', 'client.platform'],
      })

      this.logger.log(
        `Found ${campaigns.length} campaigns for clientId ${clientId}`,
      )

      return campaigns
    } catch (error) {
      this.logger.error(
        `Failed to fetch campaigns for clientId ${clientId}: ${error.message}`,
        error.stack,
      )
      return []
    }
  }

  private async processCampaign(
    campaign: IngestionClientCampaign,
    clientName?: string,
  ): Promise<void> {
    try {
      await this.syncCampaignMonths(campaign)
    } catch (error) {
      this.logger.error(
        `Error syncing months for campaign ${campaign.externalId} (ID: ${campaign.id})` +
          (clientName ? ` from client ${clientName}` : '') +
          `: ${error.message}`,
        error.stack,
      )
    }
  }

  private async syncCampaignMonths(
    campaign: IngestionClientCampaign,
  ): Promise<void> {
    this.logger.log(
      `Syncing months for campaign ${campaign.externalId} (ID: ${campaign.id})`,
    )

    await this.sqsService.send(SqsQueueName.INGESTION_CAMPAIGN_MONTH, {
      id: String(campaign.id),
      body: {
        campaignId: campaign.id,
      },
    })
  }

  async processClient(clientId: number): Promise<void> {
    const startTime = Date.now()
    this.logger.log(
      `=== SyncIngestionClientCampaignMonthsWorkerOrchestrator START (Client ID: ${clientId}) ===`,
    )

    try {
      const client = await this.ingestionClientRepository.findOne({
        where: { id: clientId },
      })

      if (!client) {
        this.logger.warn(`Client with ID ${clientId} not found.`)
        return
      }

      this.logger.log(
        `Processing client: ${client.clientName} (ID: ${client.id})`,
      )

      const campaigns = await this.getAllCampaignsByClientId(client.id)
      if (!campaigns.length) {
        this.logger.log(
          `No campaigns found for client ${client.clientName} (ID: ${client.id}).`,
        )
        this.logDuration(startTime, 'END (no campaigns)')
        return
      }

      this.logger.log(
        `Found ${campaigns.length} campaigns for client ${client.clientName} (ID: ${client.id})`,
      )

      for (const campaign of campaigns) {
        await this.ingestionCampaignMonthsDispatcher.processCampaign(campaign)
      }

      this.logDuration(startTime, 'END')
    } catch (error) {
      this.logger.error(
        `SyncIngestionClientCampaignMonthsWorkerOrchestrator FAILED for client ${clientId}`,
        error.stack,
      )
      this.logDuration(startTime, 'FAILED')
      throw error
    }
  }

  private logDuration(startTime: number, label: string): void {
    const durationSeconds = ((Date.now() - startTime) / 1000).toFixed(2)
    this.logger.log(
      `=== SyncIngestionClientCampaignMonthsWorkerOrchestrator ${label} (Duration: ${durationSeconds}s) ===`,
    )
  }
}