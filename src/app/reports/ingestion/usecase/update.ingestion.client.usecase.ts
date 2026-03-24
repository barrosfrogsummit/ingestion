import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import UpdateIngestionClientUseCaseInput from './dto/input/update.ingestion.client.usecase.input'
import UpdateIngestionClientUseCaseOutput from './dto/output/update.ingestion.client.usecase.output'
import {
  IngestionClientRepositoryToken,
  IngestionClientSegmentRepositoryToken,
} from '../ingestion.token'
import IIngestionClientRepository from '../domain/interfaces/repository/ingestion.client.repository.interface'
import IIngestionClientSegmentRepository from '../domain/interfaces/repository/ingestion.client.segment.interface.repository'
import { EntityNotFoundError } from 'typeorm'
import IngestionClient from '../domain/entities/Ingestion.client.entity'
import IngestionClientSegmentNotFoundError from 'src/domain/errors/ingestion.client.segment.not.found.error'

@Injectable()
export default class UpdateIngestionClientUseCase
  implements
    IUseCase<
      UpdateIngestionClientUseCaseInput,
      UpdateIngestionClientUseCaseOutput
    >
{
  private readonly logger = new Logger(UpdateIngestionClientUseCase.name)

  constructor(
    @Inject(IngestionClientRepositoryToken)
    private readonly ingestionClientRepository: IIngestionClientRepository,
    @Inject(IngestionClientSegmentRepositoryToken)
    private readonly ingestionClientSegmentRepository: IIngestionClientSegmentRepository,
  ) {}

  async run(
    input: UpdateIngestionClientUseCaseInput,
  ): Promise<UpdateIngestionClientUseCaseOutput> {
    this.logger.log(
      `Running UpdateIngestionClientUseCase with input: ${JSON.stringify(input)}`,
    )

    const client = await this.ingestionClientRepository.findOne({
      where: { id: input.clientId },
      relations: ['platform', 'segment'],
    })

    if (!client) {
      this.logger.warn(`Ingestion client with ID ${input.clientId} not found.`)
      throw new EntityNotFoundError(IngestionClient, input.clientId)
    }

    const segment = await this.ingestionClientSegmentRepository.findOne({
      where: { id: input.segmentId },
    })

    if (!segment) {
      this.logger.error(`Segment with ID ${input.segmentId} not found`)
      throw new IngestionClientSegmentNotFoundError(input.segmentId)
    }

    client.segment = segment

    const updatedClient = await this.ingestionClientRepository.saveOne(client)

    const clientWithRelations = await this.ingestionClientRepository.findOne({
      where: { id: updatedClient.id },
      relations: ['platform', 'segment'],
    })

    this.logger.log(
      `Client ${client.clientName} with ID ${client.id} updated successfully`,
    )

    return new UpdateIngestionClientUseCaseOutput(clientWithRelations)
  }
}

