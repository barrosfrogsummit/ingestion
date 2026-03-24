import { CustomError } from './custom.error'

export default class UnifiedReportObjectiveOutrosCannotBeUpdatedError extends CustomError {
  constructor() {
    super('Objective "OUTROS" cannot be updated', '0076')
  }
}

