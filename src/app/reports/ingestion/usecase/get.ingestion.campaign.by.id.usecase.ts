import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import IIngestionClientCampaignRepository from '../domain/interfaces/repository/ingestion.client.campaign.repository.interface'
import { IngestionClientCampaignRepositoryToken } from '../ingestion.token'
import UpdateIngestionCampaignDetailsUseCaseInput from './dto/input/update.ingestion.campaign.details.usecase.input'
import FindIngestionCampaignDetailsUseCaseOutput from './dto/output/find.ingestion.campaign.details.usecase.output'
import IngestionCampaignNotFoundError from 'src/domain/errors/ingestion.campaign.not.found.error'
import {
  UnifiedReportObjectiveRepositoryToken,
  UnifiedReportVerticalRepositoryToken,
} from '../../unified/unified.report.token'
import IUnifiedReportObjectiveRepository from '../../unified/domain/interface/repository/unified.report.objective.repository.interface'
import IUnifiedReportVerticalRepository from '../../unified/domain/interface/repository/unified.report.vertical.repository.interface'
import IngestionCampaignValidationHelper from '../helper/ingestion.campaign.validation.helper'

@Injectable()
export default class GetIngestionCampaignByIdUseCase
  implements
    IUseCase<
      UpdateIngestionCampaignDetailsUseCaseInput,
      FindIngestionCampaignDetailsUseCaseOutput
    >
{
  private readonly logger = new Logger(GetIngestionCampaignByIdUseCase.name)

  constructor(
    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly ingestionClientCampaignRepository: IIngestionClientCampaignRepository,
    @Inject(UnifiedReportObjectiveRepositoryToken)
    private readonly unifiedReportObjectiveRepository: IUnifiedReportObjectiveRepository,
    @Inject(UnifiedReportVerticalRepositoryToken)
    private readonly unifiedReportVerticalRepository: IUnifiedReportVerticalRepository,
  ) {}

  async run(
    input: UpdateIngestionCampaignDetailsUseCaseInput,
  ): Promise<FindIngestionCampaignDetailsUseCaseOutput> {
    this.logger.log(
      'Running GetIngestionCampaignByIdUseCase with input: ' +
        JSON.stringify(input),
    )

    const ingestionCampaign =
      await this.ingestionClientCampaignRepository.findOne({
        where: { id: +input.campaignId },
        relations: ['objective', 'vertical'],
      })

    if (!ingestionCampaign) {
      this.logger.error(
        `Campaign with ID ${input.campaignId} not found`,
      )
      throw new IngestionCampaignNotFoundError(input.campaignId)
    }

    if (ingestionCampaign.mediaPercentage === null || ingestionCampaign.mediaPercentage === undefined) {
      ingestionCampaign.mediaPercentage = IngestionCampaignValidationHelper.applyDefaultMediaPercentage()
    }

    if (!ingestionCampaign.objective) {
      const defaultObjective = await IngestionCampaignValidationHelper.applyDefaultObjective(
        this.unifiedReportObjectiveRepository,
      )
      if (defaultObjective) {
        ingestionCampaign.objective = defaultObjective
      }
    }

    if (!ingestionCampaign.vertical) {
      const defaultVertical = await IngestionCampaignValidationHelper.applyDefaultVertical(
        this.unifiedReportVerticalRepository,
      )
      if (defaultVertical) {
        ingestionCampaign.vertical = defaultVertical
      }
    }

    this.logger.log(
      `Found campaign ${ingestionCampaign.externalId} with ID ${input.campaignId}`,
    )

    return new FindIngestionCampaignDetailsUseCaseOutput(ingestionCampaign)
  }
}

