import { CustomError } from './custom.error';

export default class IngestionClientNotFoundError extends CustomError {
  constructor(clientId?: number) {
    super(`Ingestion client with ID ${clientId} not found.`, '0060');
  }
}
