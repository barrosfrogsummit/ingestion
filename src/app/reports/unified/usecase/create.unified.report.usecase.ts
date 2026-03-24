import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common'
import urlSlug from 'url-slug'
import { v4 as uuidv4 } from 'uuid'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import CreateUnifiedReportUseCaseInput from './dto/input/create.unified.report.usecase.input'
import CreateUnifiedReportUsecaseOutput from './dto/output/create.unified.report.usecase.output'
import {
  UnifiedReportDefaultSettingRepositoryToken,
  UnifiedReportObjectiveRepositoryToken,
  UnifiedReportRepositoryToken,
  UnifiedReportVerticalRepositoryToken,
} from '../unified.report.token'
import IUnifiedReportRepository from '../domain/interface/repository/unified.report.repository.interface'
import { IngestionClientCampaignRepositoryToken } from '../../ingestion/ingestion.token'
import IIngestionClientCampaignRepository from '../../ingestion/domain/interfaces/repository/ingestion.client.campaign.repository.interface'
import { DataSource } from 'typeorm'
import UnifiedReport from '../domain/entity/unified.report.entity'
import UnifiedReportCampaign from '../domain/entity/unified.report.campaign.entity'
import UnifiedDataHelper from './helper/unified.report.data.helper'
import UnifiedReportSetting from '../domain/entity/unified.report.setting.entity'
import IUnifiedReportDefaultSettingRepository from '../domain/interface/repository/unified.report.default.setting.repository.interface'
import IUnifiedReportObjectiveRepository from '../domain/interface/repository/unified.report.objective.repository.interface'
import UnifiedReportObjective from '../domain/entity/unified.report.objective.entity'
import IUnifiedReportVerticalRepository from '../domain/interface/repository/unified.report.vertical.repository.interface'
import IngestionCampaignValidationHelper from '../../ingestion/helper/ingestion.campaign.validation.helper'
import IngestionClientCampaign from '../../ingestion/domain/entities/Ingestion.client.campaign.entity'

@Injectable()
export default class CreateUnifiedReportUseCase
  implements
    IUseCase<CreateUnifiedReportUseCaseInput, CreateUnifiedReportUsecaseOutput>
{
  private readonly logger = new Logger(CreateUnifiedReportUseCase.name)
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
    input: CreateUnifiedReportUseCaseInput,
  ): Promise<CreateUnifiedReportUsecaseOutput> {
    this.logger.log(`Starting CreateUnifiedReportUseCaseInput`)

    const uniqueCampaignsMap = new Map(
      input.campaigns.map((campaign) => [campaign.campaignId, campaign]),
    )
    const uniqueCampaignsDto = Array.from(uniqueCampaignsMap.values())

    UnifiedDataHelper.validateForDuplicateCampaigns(input.campaigns)
    UnifiedDataHelper.validateForDuplicateSettings(input.settings)

    await UnifiedDataHelper.validateCampaigns(
      uniqueCampaignsDto,
      this.ingestionClientCampaignRepository,
    )

    const transactionResult = await this.dataSource.transaction(
      async (transactionalEntityManager) => {
        const hash = uuidv4()
        const url = urlSlug(input.name, { camelCase: false })

        const unifiedReport = new UnifiedReport()
        unifiedReport.name = input.name
        unifiedReport.startDate = input.startDate
        unifiedReport.endDate = input.endDate
        unifiedReport.hash = hash
        unifiedReport.url = url

        const savedReport = await transactionalEntityManager.save(unifiedReport)

        const unifiedCampaigns = await Promise.all(
          input.campaigns.map(async (campaignDto) => {
            const ingestionCampaign =
              await transactionalEntityManager.findOne(
                IngestionClientCampaign,
                {
                  where: { id: campaignDto.campaignId },
                  relations: ['objective', 'vertical'],
                },
              )

            if (!ingestionCampaign) {
              throw new NotFoundException(
                `Ingestion campaign with id ${campaignDto.campaignId} not found.`,
              )
            }

            if (campaignDto.objectiveId) {
              ingestionCampaign.objective =
                await IngestionCampaignValidationHelper.getObjective(
                  this.unifiedReportObjectiveRepository,
                  campaignDto.objectiveId,
                )
            }

            if (campaignDto.verticalId) {
              ingestionCampaign.vertical =
                await IngestionCampaignValidationHelper.getVertical(
                  this.unifiedReportVerticalRepository,
                  campaignDto.verticalId,
                )
            }

            if (campaignDto.midiaPercentage !== undefined) {
              IngestionCampaignValidationHelper.validateMediaPercentage(
                campaignDto.midiaPercentage,
              )
              ingestionCampaign.mediaPercentage =
                campaignDto.midiaPercentage
            }

            await transactionalEntityManager.save(ingestionCampaign)

            const unifiedCampaign = new UnifiedReportCampaign()
            unifiedCampaign.unifiedReport = savedReport
            unifiedCampaign.campaignId = ingestionCampaign.id

            if (campaignDto.objectiveId) {
              const objective = await transactionalEntityManager.findOne(
                UnifiedReportObjective,
                {
                  where: { id: campaignDto.objectiveId },
                },
              )

              if (!objective) {
                throw new NotFoundException(
                  `Objective with ID ${campaignDto.objectiveId} not found.`,
                )
              }
              unifiedCampaign.objective = objective
            }

            return unifiedCampaign
          }),
        )

        await transactionalEntityManager.save(unifiedCampaigns)

        const defaultSettings = await UnifiedDataHelper.validateSettings(
          input.settings,
          this.unifiedReportDefaultSettingRepository,
        )

        const settingsMap = new Map(
          defaultSettings.map((setting) => [setting.id, setting]),
        )

        const unifiedSettings = input.settings.map((setting) => {
          const unifiedSetting = new UnifiedReportSetting()
          unifiedSetting.unifiedReport = savedReport
          unifiedSetting.settings = settingsMap.get(setting.settingId)
          unifiedSetting.enabled = setting.enabled
          return unifiedSetting
        })

        await transactionalEntityManager.save(unifiedSettings)

        return savedReport
      },
    )

    this.logger.log(
      `Report created with ID: ${transactionResult.id}. Re-fetching to get full data...`,
    )
    const fullReport = await this.unifiedReportRepository.findOne({
      where: { id: transactionResult.id },
    })

    return fullReport
  }
}
