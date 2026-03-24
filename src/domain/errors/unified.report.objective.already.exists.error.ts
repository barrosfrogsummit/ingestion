import { CustomError } from './custom.error'

export default class UnifiedReportObjectiveAlreadyExistsError extends CustomError {
  constructor(name: string) {
    super(`Objective with name "${name}" already exists`, '0073')
  }
}

