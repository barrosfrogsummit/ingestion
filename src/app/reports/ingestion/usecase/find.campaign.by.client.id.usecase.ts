import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import IIngestionClientCampaignRepository from '../domain/interfaces/repository/ingestion.client.campaign.repository.interface'
import {
  IngestionClientCampaignRepositoryToken,
  IngestionClientRepositoryToken,
} from '../ingestion.token'
import IIngestionClientRepository from '../domain/interfaces/repository/ingestion.client.repository.interface'
import FindCampaignByClientIdUseCaseOutput from './dto/output/find.campaign.by.client.id.usecase.output'
import FindCampaignByClientIdUseCaseInput from './dto/input/find.campaign.by.client.id.usecase.input'

@Injectable()
export default class FindCampaignByClientIdUseCase
  implements
  IUseCase<
    FindCampaignByClientIdUseCaseInput,
    FindCampaignByClientIdUseCaseOutput
  > {
  private readonly logger = new Logger(FindCampaignByClientIdUseCase.name)

  constructor(
    @Inject(IngestionClientRepositoryToken)
    private readonly ingestionClientRepository: IIngestionClientRepository,
    @Inject(IngestionClientCampaignRepositoryToken)
    private readonly ingestionClientCampaignRepository: IIngestionClientCampaignRepository,
  ) { }

  async run(
    input: FindCampaignByClientIdUseCaseInput,
  ): Promise<FindCampaignByClientIdUseCaseOutput> {
    this.logger.log(
      'Running FindCampaignByClientIdUseCase with input: ' +
      JSON.stringify(input),
    )

    this.logger.log(`Searching for ingestion client with ID: ${input.id}`)

    const client = await this.ingestionClientRepository.findOne({
      where: { id: input.id },
      relations: ['segment', 'platform'],
    })

    if (!client) {
      this.logger.warn(`Ingestion client with ID ${input.id} not found.`)
    }

    const campaigns =
      await this.ingestionClientCampaignRepository.findAllByIngestionClientId(
        client.id,
      )

    this.logger.log(
      `Found ${campaigns.length} campaigns for client ID ${client.id}.`,
    )
    return new FindCampaignByClientIdUseCaseOutput({
      client,
      campaigns,
    })
  }
}
