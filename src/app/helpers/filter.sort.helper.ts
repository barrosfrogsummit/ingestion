import FieldInSortNotFound from 'src/domain/errors/field.in.sort.not.found'
import { FindOptionsOrder, Repository } from 'typeorm'

export function createOrderOptions<T>(
  sort: string | undefined,
  repository: Repository<T>,
  defaultSort: FindOptionsOrder<T>,
): FindOptionsOrder<T> {
  const order: FindOptionsOrder<T> = {}

  const allowedFields = repository.metadata.columns.map(
    (column) => column.propertyName,
  )

  if (!sort) {
    return defaultSort
  }

  const normalizedSort = sort.trim().toUpperCase()
  if (normalizedSort === 'ASC' || normalizedSort === 'DESC') {
    const defaultField = Object.keys(defaultSort)[0]

    if (defaultField) {
      order[defaultField] = normalizedSort
      return order
    }
  }

  const sortParams = sort.split(',')

  for (const param of sortParams) {
    const [field, value] = param.split(':')

    if (allowedFields.includes(field)) {
      const valueDirection = value?.toUpperCase()
      if (valueDirection === 'ASC' || valueDirection === 'DESC') {
        order[field] = valueDirection
      } else {
        order[field] = 'ASC'
      }
    } else {
      throw new FieldInSortNotFound(field)
    }
  }
  if (Object.keys(order).length === 0) {
    return defaultSort
  }

  return order
}
