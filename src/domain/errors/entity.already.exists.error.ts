import { CustomError } from './custom.error'

export default class EntityAlreadyExistsError extends CustomError {
  constructor(entity?: { name: string }) {
    const entityName = entity?.name ?? 'Entity'
    super(`${entityName} Already Exists`, '0017')
  }
}
