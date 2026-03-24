import { CustomError } from './custom.error';

export default class CampaiongWithIdNotFoundForClientError extends CustomError {
  constructor(campaignId: number,clientId: number) {
    super(`Campaign with ID ${campaignId} not found for client ${clientId}`, `0070`);
  }
}
