import { CustomError } from './custom.error'

export default class UnifiedReportDuplicateCampaignError extends CustomError {
  constructor() {
    super(
      'Cannot contain duplicate campaigns. Please send each campaign only once.',
      '0072',
    )
  }
}
