import IngestionClient from '../../../domain/entities/Ingestion.client.entity'

export default class UpdateIngestionClientUseCaseOutput extends IngestionClient {
  constructor(data: Partial<UpdateIngestionClientUseCaseOutput>) {
    super()
    Object.assign(this, data)
  }
}

