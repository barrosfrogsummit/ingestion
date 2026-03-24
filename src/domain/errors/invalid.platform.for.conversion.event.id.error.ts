import { CustomError } from './custom.error'

export default class InvalidPlatformForConversionEventIdError extends CustomError {
  constructor() {
    super(
      `The conversionEventId field is only allowed for Meta platform campaigns.`,
      '0054',
    )
  }
}
