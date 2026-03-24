import { CustomError } from './custom.error'

export default class UnifiedReportVerticalOutrosCannotBeDeletedError extends CustomError {
  constructor() {
    super('Vertical "OUTROS" cannot be deleted', '0080')
  }
}

