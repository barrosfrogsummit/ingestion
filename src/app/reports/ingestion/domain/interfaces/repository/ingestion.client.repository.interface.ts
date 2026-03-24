import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'

import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import { FindOneOptions } from 'typeorm'
import IngestionClient from '../../entities/Ingestion.client.entity'
import FindIngestionClientFilters from '../find.ingestion.client.filters.interface'
import IBaseRepository from 'src/app/financial/domain/interfaces/base.repository.interface'

export default interface IIngestionClientRepository extends IBaseRepository<IngestionClient> {
  create(input: Partial<IngestionClient>): Promise<IngestionClient>
  findWithFilterAndPagination(
    input: BaseFindInput<FindIngestionClientFilters>,
  ): Promise<BaseFindOutput<IngestionClient>>
  findOne(
    input: FindOneOptions<IngestionClient>,
  ): Promise<IngestionClient | null>
  findAll(): Promise<IngestionClient[]>
}
