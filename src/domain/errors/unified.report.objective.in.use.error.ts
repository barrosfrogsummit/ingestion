import { CustomError } from './custom.error';

export default class UnifiedReportObjectiveInUseError extends CustomError {
  constructor() {
    super(
      'Objective cannot be deleted because it is associated with one or more campaigns',
      '0091',
    );
  }
}

