import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import FindIngestionUseCaseInput from './dto/input/find.ingestion.usecase.input'
import FindIngestionUseCaseOutput from './dto/output/find.ingestion.usecase.output'
import {
  IngestionClientRepositoryToken,
  IngestionClientSegmentRepositoryToken,
  IngestionClientCampaignRepositoryToken,
} from '../ingestion.token'
import IIngestionClientRepository from '../domain/interfaces/repository/ingestion.client.repository.interface'
import IIngestionClientSegmentRepository from '../domain/interfaces/repository/ingestion.client.segment.interface.repository'
import IIngestionClientCampaignRepository from '../domain/interfaces/repository/ingestion.client.campaign.repository.interface'

@Injectable()
export default class FindIngestionUseCase
  implements IUseCase<FindIngestionUseCaseInput, FindIngestionUseCaseOutput>
{
  private readonly logger = new Logger(FindIngestionUseCase.name)

  private readonly DEFAULT_OUTROS_SEGMENT_ID = 1

  constructor(
    @Inject(IngestionClientRepositoryToken)
    private readonly ingestionClientRepository: IIngestionClientRepository,
    @Inject(IngestionClientSegmentRepositoryToken)
    private readonly ingestionClientSegmentRepository: IIngestionClientSegmentRepository,
    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly ingestionClientCampaignRepository: IIngestionClientCampaignRepository,
  ) {}

  async run(
    input: FindIngestionUseCaseInput,
  ): Promise<FindIngestionUseCaseOutput> {
    this.logger.log(
      'Running FindIngestionUseCase with input: ' + JSON.stringify(input),
    )
    const ingestions =
      await this.ingestionClientRepository.findWithFilterAndPagination({
        ...input,
        filters: { clientName: input.clientName, platformId: input.platformId },
      })

    const defaultSegment = await this.ingestionClientSegmentRepository.findOne({
      where: { id: this.DEFAULT_OUTROS_SEGMENT_ID },
    })

    const itemsWithSegment = ingestions.items.map((client) => {
      if (!client.segment && defaultSegment) {
        client.segment = defaultSegment
      }
      return client
    })

    const clientIds = itemsWithSegment.map((c) => c.id)
    const campaignCountByClientId =
      await this.ingestionClientCampaignRepository.getSyncedCampaignCountByClientIds(
        clientIds,
      )

    const itemsWithCampaignCount = itemsWithSegment.map((client) => ({
      ...client,
      campaignCount: campaignCountByClientId.get(client.id) ?? 0,
    }))

    this.logger.log('Ingestions retrieved successfully')
    return {
      ...ingestions,
      items: itemsWithCampaignCount,
    }
  }
}
