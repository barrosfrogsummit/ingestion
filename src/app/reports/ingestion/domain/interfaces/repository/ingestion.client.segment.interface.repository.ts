import IBaseRepository from 'src/app/financial/domain/interfaces/base.repository.interface'
import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'
import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import IngestionClientSegment from '../../entities/ingestion.client.segment.entity'
import FindIngestionClientSegmentFiltersInterface from '../find.ingestion.client.segment.filters.interface'

export default interface IIngestionClientSegmentRepository
  extends IBaseRepository<IngestionClientSegment> {
  findAndFilter(
    input: BaseFindInput<FindIngestionClientSegmentFiltersInterface>,
  ): Promise<BaseFindOutput<IngestionClientSegment>>
}
