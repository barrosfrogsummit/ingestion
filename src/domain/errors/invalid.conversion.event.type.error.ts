import { CustomError } from './custom.error';

export default class InvalidConversionEventTypeError extends CustomError {
  constructor() {
    super('Invalid Conversion Event Type', '0015');
  }
}
