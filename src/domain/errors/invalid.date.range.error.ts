import { CustomError } from './custom.error'

export default class InvalidDateRangeError extends CustomError {
  constructor() {
    super('Start date cannot be greater than end date', '0117')
  }
}
