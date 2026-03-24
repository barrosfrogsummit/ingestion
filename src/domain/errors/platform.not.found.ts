import { CustomError } from './custom.error';

export default class PlatformNotFoundError extends CustomError {
  constructor() {
    super('Platform Not Found', '0018');
  }
}
