import { CustomError } from './custom.error'

export default class InvalidMediaPercentageError extends CustomError {
  constructor(value: number) {
    super(
      `Invalid media_percentage: ${value}. Value must be between 0 and 100`,
      '0090',
    )
  }
}
