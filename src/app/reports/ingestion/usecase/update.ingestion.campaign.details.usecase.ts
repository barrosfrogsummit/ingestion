import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import UpdateIngestionCampaignDetailsUseCaseInput from './dto/input/update.ingestion.campaign.details.usecase.input'
import FindIngestionCampaignDetailsUseCaseOutput from './dto/output/find.ingestion.campaign.details.usecase.output'
import { IngestionClientCampaignRepositoryToken } from '../ingestion.token'
import IIngestionClientCampaignRepository from '../domain/interfaces/repository/ingestion.client.campaign.repository.interface'
import {
  UnifiedReportObjectiveRepositoryToken,
  UnifiedReportVerticalRepositoryToken,
} from '../../unified/unified.report.token'
import IUnifiedReportObjectiveRepository from '../../unified/domain/interface/repository/unified.report.objective.repository.interface'
import IUnifiedReportVerticalRepository from '../../unified/domain/interface/repository/unified.report.vertical.repository.interface'
import IngestionCampaignNotFoundError from 'src/domain/errors/ingestion.campaign.not.found.error'
import IngestionCampaignValidationHelper from '../helper/ingestion.campaign.validation.helper'

@Injectable()
export default class UpdateIngestionCampaignDetailsUseCase
  implements
    IUseCase<
      UpdateIngestionCampaignDetailsUseCaseInput,
      FindIngestionCampaignDetailsUseCaseOutput
    >
{
  private readonly logger = new Logger(UpdateIngestionCampaignDetailsUseCase.name)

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
      `Running UpdateIngestionCampaignDetailsUseCase with input: ${JSON.stringify(input)}`,
    )

    const campaign = await this.ingestionClientCampaignRepository.findOne({
      where: { id: parseInt(input.campaignId) },
      relations: ['objective', 'vertical'],
    })

    if (!campaign) {
      this.logger.error(
        `Campaign with ID ${input.campaignId} not found`,
      )
      throw new IngestionCampaignNotFoundError(input.campaignId)
    }

    campaign.objective = await IngestionCampaignValidationHelper.getObjective(
      this.unifiedReportObjectiveRepository,
      input.objectiveId,
    )

    campaign.vertical = await IngestionCampaignValidationHelper.getVertical(
      this.unifiedReportVerticalRepository,
      input.verticalId,
    )

    IngestionCampaignValidationHelper.validateMediaPercentage(
      input.mediaPercentage,
    )
    campaign.mediaPercentage = input.mediaPercentage

    const updatedCampaign = await this.ingestionClientCampaignRepository.saveOne(
      campaign,
    )

    const campaignWithRelations =
      await this.ingestionClientCampaignRepository.findOne({
        where: { id: updatedCampaign.id },
        relations: ['objective', 'vertical'],
      })

    this.logger.log(
      `Campaign ${campaign.externalId} with ID ${campaign.id} updated successfully`,
    )

    return new FindIngestionCampaignDetailsUseCaseOutput(campaignWithRelations)
  }
}

