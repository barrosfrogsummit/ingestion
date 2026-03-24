import FindIngestionUseCaseInputDto from '../../../external/dto/find.ingestion.usecase.input.dto'

export default class FindIngestionUseCaseInput extends FindIngestionUseCaseInputDto {
  constructor(data: FindIngestionUseCaseInputDto) {
    super(data)
    Object.assign(this, data)
  }
}
