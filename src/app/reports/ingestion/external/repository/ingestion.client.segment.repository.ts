import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import BaseRepository from 'src/app/financial/external/repositories/base.repository'
import { ILike, Repository } from 'typeorm'
import IngestionClientSegment from '../../domain/entities/ingestion.client.segment.entity'
import IIngestionClientSegmentRepository from '../../domain/interfaces/repository/ingestion.client.segment.interface.repository'
import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'
import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import { createOrderOptions } from 'src/app/helpers/filter.sort.helper'
import FindIngestionClientSegmentFiltersInterface from '../../domain/interfaces/find.ingestion.client.segment.filters.interface'

@Injectable()
export default class IngestionClientSegmentRepository
  extends BaseRepository<IngestionClientSegment>
  implements IIngestionClientSegmentRepository
{
  constructor(
    @InjectRepository(IngestionClientSegment)
    protected readonly repository: Repository<IngestionClientSegment>,
  ) {
    super(repository)
  }

  async findAndFilter(
    input: BaseFindInput<FindIngestionClientSegmentFiltersInterface>,
  ): Promise<BaseFindOutput<IngestionClientSegment>> {
    const { sort, page = 1, itemsPerPage = 20, filters } = input
    const { name, code } = filters || {}

    const skip = (page - 1) * itemsPerPage

    const queryBuilder = this.repository.createQueryBuilder(
      'ingestionClientSegment',
    )

    if (name) {
      queryBuilder.andWhere({
        name: ILike(`%${name}%`),
      })
    }

    if (code) {
      queryBuilder.andWhere({
        code: ILike(`%${code}%`),
      })
    }

    const order = createOrderOptions<IngestionClientSegment>(
      sort,
      this.repository,
      {
        name: 'ASC',
      },
    )
    for (const key in order) {
      queryBuilder.addOrderBy(`ingestionClientSegment.${key}`, order[key])
    }

    queryBuilder.skip(skip).take(itemsPerPage)

    const [items, total] = await queryBuilder.getManyAndCount()

    const pages = Math.ceil(total / itemsPerPage)
    return {
      total,
      page,
      pages,
      itemsPerPage: itemsPerPage,
      items,
    }
  }
}
