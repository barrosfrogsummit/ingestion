import { CustomError } from './custom.error'

export default class IngestionAlreadyExistsError extends CustomError {
  constructor() {
    super(`Ingestion Already Registered in Database`, '0069')
  }
}
