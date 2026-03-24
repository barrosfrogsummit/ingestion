import { CustomError } from './custom.error'

export default class UnifiedReportVerticalNotFoundError extends CustomError {
  constructor(id: number) {
    super(`Vertical with id ${id} not found`, '0079')
  }
}

