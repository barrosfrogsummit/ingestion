import { CustomError } from './custom.error';

export default class UnifiedReportCampaignNotFoundError extends CustomError {
  constructor(id: string) {
    super(`UnifiedReport Campaign ${id} Not Found`, '0071');
  }
}
