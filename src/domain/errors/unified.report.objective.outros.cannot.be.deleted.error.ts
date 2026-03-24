import { CustomError } from './custom.error'

export default class UnifiedReportObjectiveOutrosCannotBeDeletedError extends CustomError {
  constructor() {
    super('Objective "OUTROS" cannot be deleted', '0075')
  }
}

