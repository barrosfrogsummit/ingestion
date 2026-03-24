import { CustomError } from './custom.error';

export default class IngestionClientSegmentInUseError extends CustomError {
  constructor() {
    super(
      'Segment cannot be deleted because it is associated with one or more clients',
      '0092',
    );
  }
}

