import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'

import {
  IngestionClientCampaignRepositoryToken,
  IngestionClientRepositoryToken,
} from '../ingestion.token'
import IIngestionClientCampaignRepository from '../domain/interfaces/repository/ingestion.client.campaign.repository.interface'
import FindIngestionCampaignUseCaseInput from './dto/input/find.ingestion.campaign.usecase.input'
import FindIngestionCampaignUseCaseOutput from './dto/output/find.ingestion.campaign.usecase.output'
import IIngestionClientRepository from '../domain/interfaces/repository/ingestion.client.repository.interface'
import IngestionClientNotFoundError from 'src/domain/errors/ingestion.client.not.found.error'
import IngestionClient from '../domain/entities/Ingestion.client.entity'
import {
  UnifiedReportObjectiveRepositoryToken,
  UnifiedReportVerticalRepositoryToken,
} from '../../unified/unified.report.token'
import IUnifiedReportObjectiveRepository from '../../unified/domain/interface/repository/unified.report.objective.repository.interface'
import IUnifiedReportVerticalRepository from '../../unified/domain/interface/repository/unified.report.vertical.repository.interface'
import IngestionCampaignValidationHelper from '../helper/ingestion.campaign.validation.helper'
import InvalidDateRangeError from 'src/domain/errors/invalid.date.range.error'

@Injectable()
export default class FindIngestionCampaignUseCase
  implements
    IUseCase<
      FindIngestionCampaignUseCaseInput,
      FindIngestionCampaignUseCaseOutput
    >
{
  private readonly logger = new Logger(FindIngestionCampaignUseCase.name)

  constructor(
    @Inject(IngestionClientRepositoryToken)
    private readonly ingestionClientRepository: IIngestionClientRepository,
    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly ingestionClientCampaignRepository: IIngestionClientCampaignRepository,
    @Inject(UnifiedReportObjectiveRepositoryToken)
    private readonly unifiedReportObjectiveRepository: IUnifiedReportObjectiveRepository,
    @Inject(UnifiedReportVerticalRepositoryToken)
    private readonly unifiedReportVerticalRepository: IUnifiedReportVerticalRepository,
  ) {}

  async run(
    input: FindIngestionCampaignUseCaseInput,
  ): Promise<FindIngestionCampaignUseCaseOutput> {
    this.validateDateRange(input)
    this.logger.log(
      'Running FindCampaignCampaignUseCase with input: ' +
        JSON.stringify(input),
    )

    const client = await this.validatedClient(input)
    const campaigns =
      await this.ingestionClientCampaignRepository.findAndFilter({
        ...input,
        filters: {
          clientId: client.id.toString(),
          startDate: input.startDate,
          endDate: input.endDate,
        },
      })

    const defaultObjective = await IngestionCampaignValidationHelper.applyDefaultObjective(
      this.unifiedReportObjectiveRepository,
    )

    const defaultVertical = await IngestionCampaignValidationHelper.applyDefaultVertical(
      this.unifiedReportVerticalRepository,
    )

    const itemsWithSyncStatus = await Promise.all(
      campaigns.items.map(async (campaign) => {
        const hasSyncMonth = !!(campaign.months && campaign.months.length > 0)

        if (campaign.mediaPercentage === null || campaign.mediaPercentage === undefined) {
          campaign.mediaPercentage = IngestionCampaignValidationHelper.applyDefaultMediaPercentage()
        }

        if (!campaign.objective && defaultObjective) {
          campaign.objective = defaultObjective
        }

        if (!campaign.vertical && defaultVertical) {
          campaign.vertical = defaultVertical
        }

        return {
          ...campaign,
          hasSyncMonth: hasSyncMonth,
        }
      })
    )

    const campaignsWithSyncStatus = {
      ...campaigns,
      items: itemsWithSyncStatus,
    }

    this.logger.log(` campaigns for client ID ${client.id}.`)
    return new FindIngestionCampaignUseCaseOutput(campaignsWithSyncStatus)
  }

  private async validatedClient(
    input: FindIngestionCampaignUseCaseInput,
  ): Promise<IngestionClient> {
    this.logger.log(`Validating client ID ${input.clientId}.`)

    const client = await this.ingestionClientRepository.findOne({
      where: { id: input.clientId },
    })

    if (!client) {
      throw new IngestionClientNotFoundError()
    }

    return client
  }

  private validateDateRange(
    input: FindIngestionCampaignUseCaseInput,
  ): void {
    if (input.startDate && input.endDate) {
      const start = new Date(input.startDate)
      const end = new Date(input.endDate)

      if (start > end) {
        throw new InvalidDateRangeError()
      }
    }
  }
}
