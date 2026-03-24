import { CustomError } from './custom.error';

export default class UnifiedReportVerticalInUseError extends CustomError {
  constructor() {
    super(
      'Vertical cannot be deleted because it is associated with one or more campaigns',
      '0090',
    );
  }
}

