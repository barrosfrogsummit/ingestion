import { CustomError } from './custom.error';

export default class CampaignNotFoundError extends CustomError {
  constructor(id: number = null) {
    if (id) {
      super(`Campaign ${id} Not Found`, '0007');
    } else {
      super('Campaign Not Found', '0007');
    }
  }
}
