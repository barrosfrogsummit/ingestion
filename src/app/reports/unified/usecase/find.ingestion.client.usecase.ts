import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import FindIngestionClientByPlatformIdUseCaseInput from './dto/input/find.ingestion.client.usecase.input'
import FindIngestionClientByPlatformIdUseCaseOutput from './dto/output/find.ingestion.client.usecase.outut'
import { IngestionClientRepositoryToken } from '../../ingestion/ingestion.token'
import IIngestionClientRepository from '../../ingestion/domain/interfaces/repository/ingestion.client.repository.interface'

@Injectable()
export default class FindIngestionClientByPlatformIdUseCase
  implements
    IUseCase<
      FindIngestionClientByPlatformIdUseCaseInput,
      FindIngestionClientByPlatformIdUseCaseOutput
    >
{
  constructor(
    @Inject(IngestionClientRepositoryToken)
    private readonly ingestionClientRepository: IIngestionClientRepository,
  ) {}

  private readonly logger = new Logger(
    FindIngestionClientByPlatformIdUseCase.name,
  )
  async run(
    input: FindIngestionClientByPlatformIdUseCaseInput,
  ): Promise<FindIngestionClientByPlatformIdUseCaseOutput> {
    this.logger.log(
      'Starting FindIngestionClientByPlatformIdUseCase input: ',
      input,
    )
    const ingestionClients = (
      await this.ingestionClientRepository.find({
        where: {
          platform: { id: input.id },
        },
        relations: {
          campaigns: true,
        },
        select: {},
      })
    ).filter((client) => {
      return client.campaigns?.length > 0
    })
    const formattedResponse = ingestionClients.map((client) => {
      return {
        id: client.id,
        name: client.clientName,
      }
    })

    return formattedResponse
  }
}
