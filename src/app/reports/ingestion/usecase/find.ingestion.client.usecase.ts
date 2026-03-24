import { Inject, Injectable } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import FindIngestionClientUsecaseOutput from './dto/output/find.ingestion.client.usecase.output'
import FindIngestionClientUseCaseInput from './dto/input/findingestion.client.usecase.input'
import { IngestionClientRepositoryToken, IngestionClientCampaignRepositoryToken } from '../ingestion.token'
import IIngestionClientRepository from '../domain/interfaces/repository/ingestion.client.repository.interface'
import IIngestionClientCampaignRepository from '../domain/interfaces/repository/ingestion.client.campaign.repository.interface'

@Injectable()
export default class FindCampaingClientUseCase
  implements
    IUseCase<FindIngestionClientUseCaseInput, FindIngestionClientUsecaseOutput>
{
  constructor(
    @Inject(IngestionClientRepositoryToken)
    private readonly ingestionClientRepository: IIngestionClientRepository,
    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly ingestionClientCampaignRepository: IIngestionClientCampaignRepository,
  ) {}

  async run(
    input: FindIngestionClientUseCaseInput,
  ): Promise<FindIngestionClientUsecaseOutput> {
    const ingestions =
      await this.ingestionClientRepository.findWithFilterAndPagination({
        ...input,
        filters: { name: input.name },
      })

    const clientIds = ingestions.items.map((c) => c.id)
    const campaignCountByClientId =
      await this.ingestionClientCampaignRepository.getSyncedCampaignCountByClientIds(
        clientIds,
      )

    const itemsWithCampaignCount = ingestions.items.map((client) => ({
      ...client,
      campaignCount: campaignCountByClientId.get(client.id) ?? 0,
    }))

    return {
      ...ingestions,
      items: itemsWithCampaignCount,
    }
  }
}
