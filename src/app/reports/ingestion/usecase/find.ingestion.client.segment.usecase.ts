import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { IngestionClientSegmentRepositoryToken } from '../ingestion.token'
import IIngestionClientSegmentRepository from '../domain/interfaces/repository/ingestion.client.segment.interface.repository'
import FindIngestionClientSegmentUseCaseInput from './dto/input/find.ingestion.client.segment.usecase.input'
import { FindIngestionClientSegmentUseCaseOutput } from './dto/output/find.ingestion.client.segment.usecase.output'

@Injectable()
export default class FindIngestionClientSegmentUseCase
  implements
    IUseCase<
      FindIngestionClientSegmentUseCaseInput,
      FindIngestionClientSegmentUseCaseOutput
    >
{
  constructor(
    @Inject(IngestionClientSegmentRepositoryToken)
    private readonly ingestionClientSegmentRepository: IIngestionClientSegmentRepository,
  ) {}
  private readonly logger = new Logger(FindIngestionClientSegmentUseCase.name)
  async run(
    input: FindIngestionClientSegmentUseCaseInput,
  ): Promise<FindIngestionClientSegmentUseCaseOutput> {
    this.logger.log(
      'Running FindIngestionClientSegmentUseCase with input: ' +
        JSON.stringify(input),
    )

    const result = await this.ingestionClientSegmentRepository.findAndFilter(
      input,
    )

    this.logger.log('Ingestion Client Segment Find successfully')
    return result
  }
}
