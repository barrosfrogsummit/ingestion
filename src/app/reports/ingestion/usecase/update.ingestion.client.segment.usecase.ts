import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { IngestionClientSegmentRepositoryToken } from '../ingestion.token'
import IIngestionClientSegmentRepository from '../domain/interfaces/repository/ingestion.client.segment.interface.repository'
import IngestionClientSegment from '../domain/entities/ingestion.client.segment.entity'
import EntityNotFoundError from 'src/domain/errors/entity.not.found.error'
import UpdateIngestionClientSegmentUseCaseInput from './dto/input/update.ingestion.client.segment.usecase.input'
import { UpdateIngestionClientSegmentUseCaseOutput } from './dto/output/update.ingestion.client.segment.usecase.output'
import { Not } from 'typeorm'
import IngestionClientSegmentCodeAlreadyExistsError from 'src/domain/errors/ingestion.client.segment.code.already.exists.error'
import IngestionClientSegmentNameAlreadyExistsError from 'src/domain/errors/ingestion.client.segment.name.already.exists.error'

@Injectable()
export default class UpdateIngestionClientSegmentUseCase
  implements
    IUseCase<
      UpdateIngestionClientSegmentUseCaseInput,
      UpdateIngestionClientSegmentUseCaseOutput
    >
{
  constructor(
    @Inject(IngestionClientSegmentRepositoryToken)
    private readonly ingestionClientSegmentRepository: IIngestionClientSegmentRepository,
  ) {}
  private readonly logger = new Logger(UpdateIngestionClientSegmentUseCase.name)

  async run(
    input: UpdateIngestionClientSegmentUseCaseInput,
  ): Promise<UpdateIngestionClientSegmentUseCaseOutput> {
    this.logger.log(
      'Running UpdateIngestionClientSegmentUseCase with input: ' +
        JSON.stringify(input),
    )

    await this.validateSegmentExists(input.id)
    await this.validateCodeUnique(input.code, input.id)
    await this.validateNameUnique(input.name, input.id)

    await this.ingestionClientSegmentRepository.update(input.id, input)

    const segmentUpdated = await this.getUpdatedSegment(input.id)

    this.logger.log('Ingestion Client Segment Update successfully')
    return segmentUpdated
  }

  private async validateSegmentExists(id: number): Promise<void> {
    const segmentExists = await this.ingestionClientSegmentRepository.findOne({
      where: { id },
    })

    if (!segmentExists) {
      throw new EntityNotFoundError(IngestionClientSegment)
    }
  }

  private async validateCodeUnique(code: string, excludeId: number): Promise<void> {
    const segmentWithSameCode = await this.ingestionClientSegmentRepository.findOne({
      where: {
        code,
        id: Not(excludeId),
      },
    })

    if (segmentWithSameCode) {
      throw new IngestionClientSegmentCodeAlreadyExistsError(code)
    }
  }

  private async validateNameUnique(name: string, excludeId: number): Promise<void> {
    const segmentWithSameName = await this.ingestionClientSegmentRepository.findOne({
      where: {
        name,
        id: Not(excludeId),
      },
    })

    if (segmentWithSameName) {
      throw new IngestionClientSegmentNameAlreadyExistsError(name)
    }
  }

  private async getUpdatedSegment(id: number): Promise<UpdateIngestionClientSegmentUseCaseOutput> {
    return await this.ingestionClientSegmentRepository.findOne({
      where: { id },
    })
  }
}
