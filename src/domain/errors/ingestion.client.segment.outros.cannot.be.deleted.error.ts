import { CustomError } from './custom.error'

export default class IngestionClientSegmentOutrosCannotBeDeletedError extends CustomError {
  constructor() {
    super('Segment "OUTROS" cannot be deleted', '0077')
  }
}

