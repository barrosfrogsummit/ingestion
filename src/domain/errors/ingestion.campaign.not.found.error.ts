import { CustomError } from './custom.error'

export default class IngestionCampaignNotFoundError extends CustomError {
  constructor(campaignId: string) {
    super(`Ingestion campaign with id ${campaignId} not found`, '0091')
  }
}

