import { Inject, Injectable, Logger } from '@nestjs/common'
import IUseCase from 'src/domain/interfaces/usecase/IUseCase'
import { IngestionClientSegmentRepositoryToken } from '../ingestion.token'
import IIngestionClientSegmentRepository from '../domain/interfaces/repository/ingestion.client.segment.interface.repository'
import { CreateIngestionClientSegmentUseCaseInput } from './dto/input/create.ingestion.client.segment.usecase.input'
import { CreateIngestionClientSegmentUseCaseOutput } from './dto/output/create.ingestion.client.segment.usecase.output'
import IngestionClientSegmentCodeAlreadyExistsError from 'src/domain/errors/ingestion.client.segment.code.already.exists.error'
import IngestionClientSegmentNameAlreadyExistsError from 'src/domain/errors/ingestion.client.segment.name.already.exists.error'

@Injectable()
export default class CreateIngestionClientSegmentUseCase
  implements
    IUseCase<
      CreateIngestionClientSegmentUseCaseInput,
      CreateIngestionClientSegmentUseCaseOutput
    >
{
  constructor(
    @Inject(IngestionClientSegmentRepositoryToken)
    private readonly ingestionClientSegmentRepository: IIngestionClientSegmentRepository,
  ) {}
  private readonly logger = new Logger(CreateIngestionClientSegmentUseCase.name)

  async run(
    input: CreateIngestionClientSegmentUseCaseInput,
  ): Promise<CreateIngestionClientSegmentUseCaseOutput> {
    this.logger.log(
      'Running CreateIngestionClientSegmentUseCase with input: ' +
        JSON.stringify(input),
    )

    await this.validateCodeUnique(input.code)
    await this.validateNameUnique(input.name)

    const segment = await this.ingestionClientSegmentRepository.saveOne(input)

    this.logger.log('Ingestion Client Segment created successfully')
    return segment
  }

  private async validateCodeUnique(code: string): Promise<void> {
    const segmentWithSameCode = await this.ingestionClientSegmentRepository.findOne({
      where: { code },
    })

    if (segmentWithSameCode) {
      throw new IngestionClientSegmentCodeAlreadyExistsError(code)
    }
  }

  private async validateNameUnique(name: string): Promise<void> {
    const segmentWithSameName = await this.ingestionClientSegmentRepository.findOne({
      where: { name },
    })

    if (segmentWithSameName) {
      throw new IngestionClientSegmentNameAlreadyExistsError(name)
    }
  }
}
