import { UpdateIngestionClientSegmentUseCaseDto } from '../../../external/dto/update.ingestion.client.segment.usecase.dto'

export default class UpdateIngestionClientSegmentUseCaseInput extends UpdateIngestionClientSegmentUseCaseDto {
  id: number
  constructor(data: Partial<UpdateIngestionClientSegmentUseCaseInput>) {
    super(data)
    this.id = data.id
  }
}
