import { CustomError } from './custom.error';

export default class AdvertiserNotFoundError extends CustomError {
  constructor() {
    super('Advertiser Not Found', '0016');
  }
}
