import { CustomError } from './custom.error'

export default class UnifiedReportObjectiveNotFoundError extends CustomError {
  constructor(id: number) {
    super(`Objective with id ${id} not found`, '0074')
  }
}

