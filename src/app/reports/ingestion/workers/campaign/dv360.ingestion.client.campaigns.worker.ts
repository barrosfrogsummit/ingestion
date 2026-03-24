import { Inject, Injectable } from '@nestjs/common'
import AdvertiserCampaign from 'src/app/domain/interfaces/dtos/advertiser.campaign'
import BaseIngestionClientCampaignsWorker from './base.ingestion.client.campaigns.worker'
import { Dv360ServiceToken } from 'src/app/reports/dv360/dv360.tokens'
import IDv360Service from 'src/app/reports/dv360/domain/interfaces/dv360.service.interface'
import IngestionClientCampaign from '../../domain/entities/Ingestion.client.campaign.entity'
import IngestionClient from '../../domain/entities/Ingestion.client.entity'
import IIngestionClientCampaignRepository from '../../domain/interfaces/repository/ingestion.client.campaign.repository.interface'
import { IngestionClientCampaignRepositoryToken } from '../../ingestion.token'
import MetaCampaignVerticalHelper from '../../helper/meta.campaign.vertical.helper'
import MetaCampaignObjectiveHelper from '../../helper/meta.campaign.objective.helper'
import {
  UnifiedReportObjectiveRepositoryToken,
  UnifiedReportVerticalRepositoryToken,
} from 'src/app/reports/unified/unified.report.token'
import IUnifiedReportVerticalRepository from 'src/app/reports/unified/domain/interface/repository/unified.report.vertical.repository.interface'
import IUnifiedReportObjectiveRepository from 'src/app/reports/unified/domain/interface/repository/unified.report.objective.repository.interface'
import UnifiedReportVertical from 'src/app/reports/unified/domain/entity/unified.report.vertical.entity'
import UnifiedReportObjective from 'src/app/reports/unified/domain/entity/unified.report.objective.entity'

@Injectable()
export class Dv360IngestionClientCampaignsWorker extends BaseIngestionClientCampaignsWorker {
  constructor(
    @Inject(Dv360ServiceToken)
    private readonly dv360Service: IDv360Service,
    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly ingestionClientCampaignRepository: IIngestionClientCampaignRepository,
    @Inject(UnifiedReportVerticalRepositoryToken)
    private readonly unifiedReportVerticalRepository: IUnifiedReportVerticalRepository,
    @Inject(UnifiedReportObjectiveRepositoryToken)
    private readonly unifiedReportObjectiveRepository: IUnifiedReportObjectiveRepository,
  ) {
    super()
  }

  async syncCampaigns(ingestionClient: IngestionClient): Promise<void> {
    this.logger.log(`Starting campaign synchronization`)
    this.logger.log(`Fetching campaigns for ingestion client ${ingestionClient.clientName} (ID: ${ingestionClient.id})`)

    const apiCampaigns = await this.dv360Service.getAllAdvertiserCampaignsById(
      ingestionClient.externalId,
    )

    this.logger.log(
      `Fetched ${apiCampaigns.length} campaigns from DV360 API for client ${ingestionClient.externalId}`,
    )

    if (apiCampaigns.length === 0) {
      this.logger.log('No campaigns to sync. Finishing process.')
      return
    }

    const existingCampaigns =
      await this.ingestionClientCampaignRepository.find({
        where: { client: { id: ingestionClient.id } },
        relations: ['vertical', 'objective'],
      })

    const existingCampaignsMap = new Map<string, IngestionClientCampaign>()
    for (const existingCampaign of existingCampaigns) {
      existingCampaignsMap.set(existingCampaign.externalId, existingCampaign)
    }

    const verticalCache = new Map<string, UnifiedReportVertical>()
    const objectiveCache = new Map<string, UnifiedReportObjective>()
    const syncDate = new Date()
    const campaignsToPersist: IngestionClientCampaign[] = []

    for (const apiCampaign of apiCampaigns) {
      const existingCampaign = existingCampaignsMap.get(apiCampaign.id) ?? null

      if (existingCampaign) {
        const hasChanges = await this.updateCampaign(
          apiCampaign,
          existingCampaign,
          ingestionClient,
          syncDate,
          verticalCache,
          objectiveCache,
        )

        if (hasChanges) {
          campaignsToPersist.push(existingCampaign)
        } else {
          this.logger.log(
            `No updates needed for campaign ${apiCampaign.id}.`,
          )
        }
        continue
      }

      const newCampaign = await this.buildCampaignEntity(
        apiCampaign,
        ingestionClient,
        syncDate,
        verticalCache,
        objectiveCache,
      )
      campaignsToPersist.push(newCampaign)
    }

    if (campaignsToPersist.length > 0) {
      await this.ingestionClientCampaignRepository.save(campaignsToPersist)
      this.logger.log(
        `Persisted ${campaignsToPersist.length} campaign(s) for client ${ingestionClient.externalId}.`,
      )
    } else {
      this.logger.log('No campaign changes detected. Skipping persistence.')
    }
  }

  private async buildCampaignEntity(
    apiCampaign: AdvertiserCampaign,
    ingestionClient: IngestionClient,
    syncDate: Date,
    verticalCache: Map<string, UnifiedReportVertical>,
    objectiveCache: Map<string, UnifiedReportObjective>,
  ): Promise<IngestionClientCampaign> {
    this.logger.log(
      `Saving new campaign ${apiCampaign.id} to the database.`,
    )
    const newCampaign = new IngestionClientCampaign()
    newCampaign.client = ingestionClient
    newCampaign.externalId = apiCampaign.id
    newCampaign.name = apiCampaign.name
    newCampaign.lastSync = null

    const clientName = ingestionClient.clientName
    const platformName = ingestionClient.platform?.name ?? 'DV360'

    newCampaign.vertical = await MetaCampaignVerticalHelper.resolveVertical({
      campaignExternalId: apiCampaign.id,
      campaignName: apiCampaign.name,
      clientExternalId: ingestionClient.externalId,
      clientName,
      syncDate,
      existingVertical: null,
      verticalRepository: this.unifiedReportVerticalRepository,
      cache: verticalCache,
    })

    newCampaign.objective = await MetaCampaignObjectiveHelper.resolveObjective({
      campaignExternalId: apiCampaign.id,
      campaignName: apiCampaign.name,
      clientExternalId: ingestionClient.externalId,
      clientName,
      platformName,
      syncDate,
      existingObjective: null,
      objectiveRepository: this.unifiedReportObjectiveRepository,
      cache: objectiveCache,
    })

    this.logger.log(`Campaign ${apiCampaign.id} saved successfully.`)
    return newCampaign
  }

  private async updateCampaign(
    apiCampaign: AdvertiserCampaign,
    existingCampaign: IngestionClientCampaign,
    ingestionClient: IngestionClient,
    syncDate: Date,
    verticalCache: Map<string, UnifiedReportVertical>,
    objectiveCache: Map<string, UnifiedReportObjective>,
  ): Promise<boolean> {
    let needsUpdate = false

    if (existingCampaign.name !== apiCampaign.name) {
      this.logger.log(
        `Updating campaign ${apiCampaign.id} name from ${existingCampaign.name} to ${apiCampaign.name}.`,
      )
      existingCampaign.name = apiCampaign.name
      needsUpdate = true
    }

    if (existingCampaign.lastSync !== null) {
      existingCampaign.lastSync = null
      needsUpdate = true
    }

    const clientName = ingestionClient.clientName
    const platformName = ingestionClient.platform?.name ?? 'DV360'

    const resolvedVertical = await MetaCampaignVerticalHelper.resolveVertical({
      campaignExternalId: apiCampaign.id,
      campaignName: apiCampaign.name,
      clientExternalId: ingestionClient.externalId,
      clientName,
      syncDate,
      existingVertical: existingCampaign.vertical,
      verticalRepository: this.unifiedReportVerticalRepository,
      cache: verticalCache,
    })

    if (
      !existingCampaign.vertical ||
      existingCampaign.vertical.id !== resolvedVertical.id
    ) {
      this.logger.log(
        `Updating campaign ${apiCampaign.id} vertical from ${existingCampaign.vertical?.name ?? 'undefined'} to ${resolvedVertical.name}.`,
      )
      existingCampaign.vertical = resolvedVertical
      needsUpdate = true
    }

    const resolvedObjective =
      await MetaCampaignObjectiveHelper.resolveObjective({
        campaignExternalId: apiCampaign.id,
        campaignName: apiCampaign.name,
        clientExternalId: ingestionClient.externalId,
        clientName,
        platformName,
        syncDate,
        existingObjective: existingCampaign.objective,
        objectiveRepository: this.unifiedReportObjectiveRepository,
        cache: objectiveCache,
      })

    if (
      !existingCampaign.objective ||
      existingCampaign.objective.id !== resolvedObjective.id
    ) {
      this.logger.log(
        `Updating campaign ${apiCampaign.id} objective from ${existingCampaign.objective?.name ?? 'undefined'} to ${resolvedObjective.name}.`,
      )
      existingCampaign.objective = resolvedObjective
      needsUpdate = true
    }

    if (needsUpdate) {
      this.logger.log(`Campaign ${apiCampaign.id} updated successfully.`)
    }

    return needsUpdate
  }
}
