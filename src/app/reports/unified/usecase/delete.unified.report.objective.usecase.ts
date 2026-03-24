import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { UnifiedReportObjectiveRepositoryToken } from '../unified.report.token'
import IUnifiedReportObjectiveRepository from '../domain/interface/repository/unified.report.objective.repository.interface'
import DeleteUnifiedReportObjectiveUseCaseInput from './dto/input/delete.unified.report.objective.usecase.input'
import DeleteUnifiedReportObjectiveUseCaseOutput from './dto/output/delete.unified.report.objective.usecase.output'
import UnifiedReportObjectiveNotFoundError from 'src/domain/errors/unified.report.objective.not.found.error'
import UnifiedReportObjectiveOutrosCannotBeDeletedError from 'src/domain/errors/unified.report.objective.outros.cannot.be.deleted.error'
import UnifiedReportObjectiveInUseError from 'src/domain/errors/unified.report.objective.in.use.error'
import { IngestionClientCampaignRepositoryToken } from '../../ingestion/ingestion.token'
import IIngestionClientCampaignRepository from '../../ingestion/domain/interfaces/repository/ingestion.client.campaign.repository.interface'

@Injectable()
export default class DeleteUnifiedReportObjectiveUseCase
  implements
    IUseCase<
      DeleteUnifiedReportObjectiveUseCaseInput,
      DeleteUnifiedReportObjectiveUseCaseOutput
    >
{
  private readonly OUTROS_ID = 1

  constructor(
    @Inject(UnifiedReportObjectiveRepositoryToken)
    private readonly objectiveRepository: IUnifiedReportObjectiveRepository,
    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly campaignRepository: IIngestionClientCampaignRepository,
  ) {}
  private readonly logger = new Logger(
    DeleteUnifiedReportObjectiveUseCase.name,
  )

  async run(
    input: DeleteUnifiedReportObjectiveUseCaseInput,
  ): Promise<DeleteUnifiedReportObjectiveUseCaseOutput> {
    this.logger.log(
      'Running DeleteUnifiedReportObjectiveUseCase with input: ' +
        JSON.stringify(input),
    )

    if (input.id == this.OUTROS_ID) {
      throw new UnifiedReportObjectiveOutrosCannotBeDeletedError()
    }

    const objective = await this.objectiveRepository.findOne({
      where: { id: input.id },
    })

    if (!objective) {
      throw new UnifiedReportObjectiveNotFoundError(input.id)
    }

    const campaignUsingObjective = await this.campaignRepository.findOne({
      where: { objective: { id: input.id } },
    })

    if (campaignUsingObjective) {
      throw new UnifiedReportObjectiveInUseError()
    }

    await this.objectiveRepository.delete(input.id)

    this.logger.log('Unified Report Objective deleted successfully')
    return new DeleteUnifiedReportObjectiveUseCaseOutput()
  }
}

