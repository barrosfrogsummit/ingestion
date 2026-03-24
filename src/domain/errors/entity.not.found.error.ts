import { CustomError } from './custom.error'

export default class EntityNotFoundError extends CustomError {
  constructor(entity?: { name: string }) {
    const entityName = entity?.name ?? 'Entity'
    super(`${entityName} Not Found`, '0019')
  }
}
