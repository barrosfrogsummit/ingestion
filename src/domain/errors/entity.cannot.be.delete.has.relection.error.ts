import { CustomError } from './custom.error'

export default class EntityCannotBeDeleteHasRelactionsError extends CustomError {
    constructor(entity: string) {
        super(
          `Entity [${entity}] cannot be deleted, because has active relations.`,
          '0060',
        )
  }
}
