import { CreateIngestionClientSegmentUseCaseDto } from '../../../external/dto/create.ingestion.client.segment.usecase.dto'

export class CreateIngestionClientSegmentUseCaseInput extends CreateIngestionClientSegmentUseCaseDto {
  constructor(data: CreateIngestionClientSegmentUseCaseDto) {
    super(data)
  }
}
