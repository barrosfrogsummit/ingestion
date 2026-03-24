import { CustomError } from './custom.error'

export default class UnifiedReportVerticalOutrosCannotBeUpdatedError extends CustomError {
  constructor() {
    super('Vertical "OUTROS" cannot be updated', '0081')
  }
}

