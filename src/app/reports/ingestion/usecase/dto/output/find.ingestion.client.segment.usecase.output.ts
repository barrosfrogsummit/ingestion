import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import IngestionClientSegment from '../../../domain/entities/ingestion.client.segment.entity'

export class FindIngestionClientSegmentUseCaseOutput
  implements BaseFindOutput<IngestionClientSegment>
{
  total: number
  page: number
  itemsPerPage: number
  pages: number
  items: IngestionClientSegment[]
}
