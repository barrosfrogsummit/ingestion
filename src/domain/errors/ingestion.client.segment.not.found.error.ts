import { CustomError } from './custom.error'

export default class IngestionClientSegmentNotFoundError extends CustomError {
  constructor(segmentId: number) {
    super(`Ingestion client segment with id ${segmentId} not found`, '0092')
  }
}

