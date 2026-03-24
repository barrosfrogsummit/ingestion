import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { IngestionClientSegmentRepositoryToken } from '../ingestion.token'
import IIngestionClientSegmentRepository from '../domain/interfaces/repository/ingestion.client.segment.interface.repository'
import IngestionClientSegment from '../domain/entities/ingestion.client.segment.entity'
import EntityNotFoundError from 'src/domain/errors/entity.not.found.error'
import GetIngestionClientSegmentUseCaseInput from './dto/input/get.ingestion.client.segment.usecase.input'
import { GetIngestionClientSegmentUseCaseOutput } from './dto/output/get.ingestion.client.segment.usecase.output'

@Injectable()
export default class GetIngestionClientSegmentUseCase
  implements
    IUseCase<
      GetIngestionClientSegmentUseCaseInput,
      GetIngestionClientSegmentUseCaseOutput
    >
{
  constructor(
    @Inject(IngestionClientSegmentRepositoryToken)
    private readonly ingestionClientSegmentRepository: IIngestionClientSegmentRepository,
  ) {}
  private readonly logger = new Logger(GetIngestionClientSegmentUseCase.name)
  async run(
    input: GetIngestionClientSegmentUseCaseInput,
  ): Promise<GetIngestionClientSegmentUseCaseOutput> {
    this.logger.log(
      'Running GetIngestionClientSegmentUseCase with input: ' +
        JSON.stringify(input),
    )

    const segmentExists = await this.ingestionClientSegmentRepository.findOne({
      where: {
        id: input.id,
      },
    })

    if (!segmentExists) {
      throw new EntityNotFoundError(IngestionClientSegment)
    }

    this.logger.log('Ingestion Client Segment Get successfully')
    return segmentExists
  }
}
