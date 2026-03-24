import { CustomError } from './custom.error'

export default class UnifiedReportVerticalAlreadyExistsError extends CustomError {
  constructor(name: string) {
    super(`Vertical with name "${name}" already exists`, '0078')
  }
}

