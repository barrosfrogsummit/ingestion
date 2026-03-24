import { CustomError } from './custom.error';

export default class IngestionClientSegmentCodeAlreadyExistsError extends CustomError {
  constructor(code: string) {
    super(
      `Segment with code '${code}' already exists`,
      '0093',
    );
  }
}

