import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'
import FindIngestionClientSegmentFiltersInterface from '../../../domain/interfaces/find.ingestion.client.segment.filters.interface'

export default class FindIngestionClientSegmentUseCaseInput
  implements BaseFindInput<FindIngestionClientSegmentFiltersInterface>
{
  page?: number
  itemsPerPage?: number
  sort?: string
  filters?: FindIngestionClientSegmentFiltersInterface

  constructor(input: Partial<FindIngestionClientSegmentUseCaseInput>) {
    Object.assign(this, input)
  }
}
