import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { UnifiedReportVerticalRepositoryToken } from '../unified.report.token'
import IUnifiedReportVerticalRepository from '../domain/interface/repository/unified.report.vertical.repository.interface'
import DeleteUnifiedReportVerticalUseCaseInput from './dto/input/delete.unified.report.vertical.usecase.input'
import DeleteUnifiedReportVerticalUseCaseOutput from './dto/output/delete.unified.report.vertical.usecase.output'
import UnifiedReportVerticalNotFoundError from 'src/domain/errors/unified.report.vertical.not.found.error'
import UnifiedReportVerticalOutrosCannotBeDeletedError from 'src/domain/errors/unified.report.vertical.outros.cannot.be.deleted.error'
import UnifiedReportVerticalInUseError from 'src/domain/errors/unified.report.vertical.in.use.error'
import { IngestionClientCampaignRepositoryToken } from '../../ingestion/ingestion.token'
import IIngestionClientCampaignRepository from '../../ingestion/domain/interfaces/repository/ingestion.client.campaign.repository.interface'

@Injectable()
export default class DeleteUnifiedReportVerticalUseCase
  implements
    IUseCase<
      DeleteUnifiedReportVerticalUseCaseInput,
      DeleteUnifiedReportVerticalUseCaseOutput
    >
{
  private readonly OUTROS_ID = 1

  constructor(
    @Inject(UnifiedReportVerticalRepositoryToken)
    private readonly verticalRepository: IUnifiedReportVerticalRepository,
    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly campaignRepository: IIngestionClientCampaignRepository,
  ) {}
  private readonly logger = new Logger(DeleteUnifiedReportVerticalUseCase.name)

  async run(
    input: DeleteUnifiedReportVerticalUseCaseInput,
  ): Promise<DeleteUnifiedReportVerticalUseCaseOutput> {
    this.logger.log(
      'Running DeleteUnifiedReportVerticalUseCase with input: ' +
        JSON.stringify(input),
    )

    if (input.id == this.OUTROS_ID) {
      throw new UnifiedReportVerticalOutrosCannotBeDeletedError()
    }

    const vertical = await this.verticalRepository.findOne({
      where: { id: input.id },
    })

    if (!vertical) {
      throw new UnifiedReportVerticalNotFoundError(input.id)
    }

    const campaignUsingVertical = await this.campaignRepository.findOne({
      where: { vertical: { id: input.id } },
    })

    if (campaignUsingVertical) {
      throw new UnifiedReportVerticalInUseError()
    }

    await this.verticalRepository.delete(input.id)

    this.logger.log('Unified Report Vertical deleted successfully')
    return new DeleteUnifiedReportVerticalUseCaseOutput()
  }
}

