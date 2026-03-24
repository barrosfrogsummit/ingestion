import { CustomError } from './custom.error';

export default class EntityCannotBeDeletedError extends CustomError {
  constructor(entity?: { name: string }) {
    const entityName = entity?.name ?? 'Entity'
    super(`${entityName} Cannot Be Deleted`, '0020')
  }
}
