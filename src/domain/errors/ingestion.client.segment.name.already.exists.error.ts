import { CustomError } from './custom.error';

export default class IngestionClientSegmentNameAlreadyExistsError extends CustomError {
  constructor(name: string) {
    super(
      `Segment with name '${name}' already exists`,
      '0094',
    );
  }
}

