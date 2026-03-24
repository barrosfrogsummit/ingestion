import { CustomError } from './custom.error'

export default class FieldInSortNotFound extends CustomError {
  constructor(field: string) {
    super(`Sorting by field '${field}' is not allowed.`, '0046')
  }
}
