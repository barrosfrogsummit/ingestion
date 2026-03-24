import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import {
  IngestionClientRepositoryToken,
  IngestionClientSegmentRepositoryToken,
} from '../ingestion.token'
import IIngestionClientSegmentRepository from '../domain/interfaces/repository/ingestion.client.segment.interface.repository'
import IngestionClientSegment from '../domain/entities/ingestion.client.segment.entity'
import EntityNotFoundError from 'src/domain/errors/entity.not.found.error'
import DeleteIngestionClientSegmentUseCaseInput from './dto/input/delete.ingestion.client.segment.usecase.input'
import { DeleteIngestionClientSegmentUseCaseOutput } from './dto/output/delete.ingestion.client.segment.usecase.output'
import IngestionClientSegmentOutrosCannotBeDeletedError from 'src/domain/errors/ingestion.client.segment.outros.cannot.be.deleted.error'
import IngestionClientSegmentInUseError from 'src/domain/errors/ingestion.client.segment.in.use.error'
import IIngestionClientRepository from '../domain/interfaces/repository/ingestion.client.repository.interface'

@Injectable()
export default class DeleteIngestionClientSegmentUseCase
  implements
  IUseCase<
    DeleteIngestionClientSegmentUseCaseInput,
    DeleteIngestionClientSegmentUseCaseOutput
  > {
  private readonly OUTROS_ID = 1

  constructor(
    @Inject(IngestionClientSegmentRepositoryToken)
    private readonly ingestionClientSegmentRepository: IIngestionClientSegmentRepository,
    @Inject(IngestionClientRepositoryToken)
    private readonly ingestionClientRepository: IIngestionClientRepository,
  ) {}
  private readonly logger = new Logger(DeleteIngestionClientSegmentUseCase.name)
  async run(
    input: DeleteIngestionClientSegmentUseCaseInput,
  ): Promise<DeleteIngestionClientSegmentUseCaseOutput> {
    this.logger.log(
      'Running DeleteIngestionClientSegmentUseCase with input: ' +
        JSON.stringify(input),
    )

    if (input.id == this.OUTROS_ID) {
      throw new IngestionClientSegmentOutrosCannotBeDeletedError()
    }

    const segmentExists = await this.ingestionClientSegmentRepository.findOne({
      where: {
        id: input.id,
      },
    })

    if (!segmentExists) {
      throw new EntityNotFoundError(IngestionClientSegment)
    }

    const clientUsingSegment = await this.ingestionClientRepository.findOne({
      where: { segment: { id: input.id } },
    })

    if (clientUsingSegment) {
      throw new IngestionClientSegmentInUseError()
    }

    await this.ingestionClientSegmentRepository.delete(input.id)

    this.logger.log('Ingestion Client Segment Deleted successfully')
    return new DeleteIngestionClientSegmentUseCaseOutput()
  }
}
