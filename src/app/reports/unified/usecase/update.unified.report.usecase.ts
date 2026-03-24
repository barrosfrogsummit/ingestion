import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import {
  UnifiedReportDefaultSettingRepositoryToken,
  UnifiedReportRepositoryToken,
  UnifiedReportObjectiveRepositoryToken,
  UnifiedReportVerticalRepositoryToken,
} from '../unified.report.token'
import IUnifiedReportRepository from '../domain/interface/repository/unified.report.repository.interface'
import { IngestionClientCampaignRepositoryToken } from '../../ingestion/ingestion.token'
import IIngestionClientCampaignRepository from '../../ingestion/domain/interfaces/repository/ingestion.client.campaign.repository.interface'
import { DataSource, EntityManager, In } from 'typeorm'
import UnifiedReport from '../domain/entity/unified.report.entity'
import UnifiedReportCampaign from '../domain/entity/unified.report.campaign.entity'
import UpdateUnifiedReportUseCaseInput from './dto/input/update.unified.report.usecase.input'
import UpdateUnifiedReportUseCaseOutput from './dto/output/update.unified.report.usecase.output'
import EntityNotFoundError from 'src/domain/errors/entity.not.found.error'
import UnifiedDataHelper from './helper/unified.report.data.helper'
import IUnifiedReportDefaultSettingRepository from '../domain/interface/repository/unified.report.default.setting.repository.interface'
import UnifiedReportSetting from '../domain/entity/unified.report.setting.entity'
import UnifiedReportDefaultSetting from '../domain/entity/unified.report.default.setting.entity'
import urlSlug from 'url-slug'
import { v4 as uuidv4 } from 'uuid'
import UnifiedReportObjective from '../domain/entity/unified.report.objective.entity'
import IngestionClientCampaign from '../../ingestion/domain/entities/Ingestion.client.campaign.entity'
import IUnifiedReportObjectiveRepository from '../domain/interface/repository/unified.report.objective.repository.interface'
import IUnifiedReportVerticalRepository from '../domain/interface/repository/unified.report.vertical.repository.interface'
import IngestionCampaignValidationHelper from '../../ingestion/helper/ingestion.campaign.validation.helper'
@Injectable()
export default class UpdateUnifiedReportUseCase
  implements
    IUseCase<UpdateUnifiedReportUseCaseInput, UpdateUnifiedReportUseCaseOutput>
{
  private readonly logger = new Logger(UpdateUnifiedReportUseCase.name)
  constructor(
    private readonly dataSource: DataSource,
    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly ingestionClientCampaignRepository: IIngestionClientCampaignRepository,
    @Inject(UnifiedReportRepositoryToken)
    private readonly unifiedReportRepository: IUnifiedReportRepository,
    @Inject(UnifiedReportDefaultSettingRepositoryToken)
    private readonly unifiedReportDefaultSettingRepository: IUnifiedReportDefaultSettingRepository,
    @Inject(UnifiedReportObjectiveRepositoryToken)
    private readonly unifiedReportObjectiveRepository: IUnifiedReportObjectiveRepository,
    @Inject(UnifiedReportVerticalRepositoryToken)
    private readonly unifiedReportVerticalRepository: IUnifiedReportVerticalRepository,
  ) {}

  async run(
    input: UpdateUnifiedReportUseCaseInput,
  ): Promise<UpdateUnifiedReportUseCaseOutput> {
    this.logger.log(
      `Starting UpdateUnifiedReportUseCaseInput`,
      JSON.stringify(input),
    )

    const uniqueCampaignsMap = new Map(
      input.campaigns.map((campaign) => [campaign.campaignId, campaign]),
    )
    const uniqueCampaignsDto = Array.from(uniqueCampaignsMap.values())

    UnifiedDataHelper.validateForDuplicateCampaigns(input.campaigns)

    await UnifiedDataHelper.validateCampaigns(
      uniqueCampaignsDto,
      this.ingestionClientCampaignRepository,
    )

    const transactionResult = await this.dataSource.transaction(
      async (transactionalEntityManager) => {
        const unifiedReport = await this.validateUnifiedReport(
          input.id,
          transactionalEntityManager,
        )

        await this.deleteRemovedCampaigns(
          unifiedReport,
          uniqueCampaignsDto,
          transactionalEntityManager,
        )

        const campaignsUpdated = await this.updateCampaigns(
          input.campaigns,
          unifiedReport,
          transactionalEntityManager,
        )

        const newUnifiedSettings = await this.updateUnifiedReportSettings(
          input.settings,
          unifiedReport,
          transactionalEntityManager,
        )

        this.updateUnifiedReportFields(
          unifiedReport,
          input,
          campaignsUpdated,
          newUnifiedSettings,
        )

        return transactionalEntityManager.save(unifiedReport)
      },
    )

    this.logger.log(
      `Report Updated with ID: ${transactionResult.id}. Re-fetching to get full data...`,
    )
    const fullReport = await this.unifiedReportRepository.findOne({
      where: { id: transactionResult.id },
    })

    return fullReport
  }

  private async validateUnifiedReport(
    id: number,
    manager: EntityManager,
  ): Promise<UnifiedReport> {
    this.logger.log('starting validateUnifiedReport')
    const unifiedExists = await manager.findOne(UnifiedReport, {
      where: { id },
      relations: ['campaigns', 'settings'],
    })

    if (!unifiedExists) throw new EntityNotFoundError(UnifiedReport)

    return unifiedExists
  }

  private async deleteRemovedCampaigns(
    unifiedReport: UnifiedReport,
    uniqueCampaignsDto: Array<{ campaignId: number }>,
    transactionalEntityManager: EntityManager,
  ): Promise<void> {
    const incomingCampaignIds = new Set(
      uniqueCampaignsDto.map((campaign) => campaign.campaignId),
    )

    const campaignsToDelete = unifiedReport.campaigns.filter(
      (campaign) => !incomingCampaignIds.has(campaign.campaignId),
    )

    if (campaignsToDelete.length > 0) {
      await transactionalEntityManager.softRemove(campaignsToDelete)
    }
  }

  private async updateCampaigns(
    incomingCampaigns: Array<{
      campaignId: number
      objectiveId?: number
      verticalId?: number
      midiaPercentage?: number
    }>,
    unifiedReport: UnifiedReport,
    transactionalEntityManager: EntityManager,
  ): Promise<UnifiedReportCampaign[]> {
    const campaignsUpdated: UnifiedReportCampaign[] = []

    for (const incomingCampaign of incomingCampaigns) {
      await this.updateIngestionCampaign(
        incomingCampaign,
        transactionalEntityManager,
      )

      const campaign = await this.updateOrCreateUnifiedCampaign(
        incomingCampaign,
        unifiedReport,
        transactionalEntityManager,
      )

      campaignsUpdated.push(campaign)
    }

    return campaignsUpdated
  }

  private async updateIngestionCampaign(
    incomingCampaign: {
      campaignId: number
      objectiveId?: number
      verticalId?: number
      midiaPercentage?: number
    },
    transactionalEntityManager: EntityManager,
  ): Promise<void> {
    const ingestionCampaign = await transactionalEntityManager.findOne(
      IngestionClientCampaign,
      {
        where: { id: incomingCampaign.campaignId },
        relations: ['objective', 'vertical'],
      },
    )

    if (!ingestionCampaign) {
      throw new NotFoundException(
        `Ingestion campaign with id ${incomingCampaign.campaignId} not found.`,
      )
    }

    if (incomingCampaign.objectiveId) {
      ingestionCampaign.objective =
        await IngestionCampaignValidationHelper.getObjective(
          this.unifiedReportObjectiveRepository,
          incomingCampaign.objectiveId,
        )
    }

    if (incomingCampaign.verticalId) {
      ingestionCampaign.vertical =
        await IngestionCampaignValidationHelper.getVertical(
          this.unifiedReportVerticalRepository,
          incomingCampaign.verticalId,
        )
    }

    if (incomingCampaign.midiaPercentage !== undefined) {
      IngestionCampaignValidationHelper.validateMediaPercentage(
        incomingCampaign.midiaPercentage,
      )
      ingestionCampaign.mediaPercentage = incomingCampaign.midiaPercentage
    }

    await transactionalEntityManager.save(ingestionCampaign)
  }

  private async updateOrCreateUnifiedCampaign(
    incomingCampaign: {
      campaignId: number
      objectiveId?: number
    },
    unifiedReport: UnifiedReport,
    transactionalEntityManager: EntityManager,
  ): Promise<UnifiedReportCampaign> {
    const ingestionCampaign = await transactionalEntityManager.findOne(
      IngestionClientCampaign,
      {
        where: { id: incomingCampaign.campaignId },
      },
    )

    if (!ingestionCampaign) {
      throw new NotFoundException(
        `Ingestion campaign with id ${incomingCampaign.campaignId} not found.`,
      )
    }

    let campaign = unifiedReport.campaigns.find(
      (c) => c.campaignId === ingestionCampaign.id,
    )

    if (campaign) {
      if (incomingCampaign.objectiveId) {
        campaign.objective = await this.getObjectiveForCampaign(
          incomingCampaign.objectiveId,
          transactionalEntityManager,
        )
      }
    } else {
      campaign = new UnifiedReportCampaign()
      campaign.campaignId = ingestionCampaign.id

      if (incomingCampaign.objectiveId) {
        campaign.objective = await this.getObjectiveForCampaign(
          incomingCampaign.objectiveId,
          transactionalEntityManager,
        )
      }
    }

    return campaign
  }

  private async getObjectiveForCampaign(
    objectiveId: number,
    transactionalEntityManager: EntityManager,
  ): Promise<UnifiedReportObjective> {
    const objective = await transactionalEntityManager.findOne(
      UnifiedReportObjective,
      {
        where: { id: objectiveId },
      },
    )

    if (!objective) {
      throw new NotFoundException(
        `Objective with ID ${objectiveId} not found.`,
      )
    }

    return objective
  }

  private async updateUnifiedReportSettings(
    settings: Array<{ settingId: number; enabled: boolean }>,
    unifiedReport: UnifiedReport,
    transactionalEntityManager: EntityManager,
  ): Promise<UnifiedReportSetting[]> {
    if (unifiedReport.settings && unifiedReport.settings.length > 0) {
      await transactionalEntityManager.remove(unifiedReport.settings)
    }

    const settingIds = settings.map((s) => s.settingId)

    const defaultSettings =
      await this.unifiedReportDefaultSettingRepository.find({
        where: { id: In(settingIds) },
      })

    if (defaultSettings.length !== settingIds.length) {
      throw new EntityNotFoundError(UnifiedReportDefaultSetting)
    }

    const defaultSettingsMap = new Map(
      defaultSettings.map((ds) => [ds.id, ds]),
    )

    return settings.map((setting) => {
      const unifiedSetting = new UnifiedReportSetting()
      unifiedSetting.settings = defaultSettingsMap.get(setting.settingId)
      unifiedSetting.enabled = setting.enabled
      return unifiedSetting
    })
  }

  private updateUnifiedReportFields(
    unifiedReport: UnifiedReport,
    input: UpdateUnifiedReportUseCaseInput,
    campaignsUpdated: UnifiedReportCampaign[],
    newUnifiedSettings: UnifiedReportSetting[],
  ): void {
    unifiedReport.name = input.name
    unifiedReport.startDate = input.startDate
    unifiedReport.endDate = input.endDate
    unifiedReport.campaigns = campaignsUpdated
    unifiedReport.settings = newUnifiedSettings

    if (input.updateLink) {
      unifiedReport.url = urlSlug(input.name, {
        camelCase: false,
      })
      unifiedReport.hash = uuidv4()
    }
  }
}
