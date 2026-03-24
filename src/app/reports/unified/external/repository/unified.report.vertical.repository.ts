import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import BaseRepository from 'src/app/financial/external/repositories/base.repository'
import { ILike, Repository } from 'typeorm'
import UnifiedReportVertical from '../../domain/entity/unified.report.vertical.entity'
import IUnifiedReportVerticalRepository from '../../domain/interface/repository/unified.report.vertical.repository.interface'
import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'
import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import { createOrderOptions } from 'src/app/helpers/filter.sort.helper'
import FindUnifiedReportVerticalFiltersInterface from '../../domain/interface/find.unified.report.vertical.filters.interface'

@Injectable()
export default class UnifiedReportVerticalRepository
  extends BaseRepository<UnifiedReportVertical>
  implements IUnifiedReportVerticalRepository {
  constructor(
    @InjectRepository(UnifiedReportVertical)
    protected readonly repository: Repository<UnifiedReportVertical>,
  ) {
    super(repository)
  }

  async findAndFilter(
    input: BaseFindInput<FindUnifiedReportVerticalFiltersInterface>,
  ): Promise<BaseFindOutput<UnifiedReportVertical>> {
    const { sort, page = 1, itemsPerPage = 20, filters } = input
    const { name } = filters || {}

    const skip = (page - 1) * itemsPerPage

    const queryBuilder = this.repository.createQueryBuilder(
      'unifiedReportVertical',
    )

    if (name) {
      queryBuilder.andWhere({
        name: ILike(`%${name}%`),
      })
    }

    const order = createOrderOptions<UnifiedReportVertical>(
      sort,
      this.repository,
      {
        name: 'ASC',
      },
    )
    for (const key in order) {
      queryBuilder.addOrderBy(`unifiedReportVertical.${key}`, order[key])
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

  async findByName(name: string): Promise<UnifiedReportVertical | null> {
    return this.repository.findOne({
      where: { name },
    })
  }

  async findByNameInsensitive(
    name: string,
  ): Promise<UnifiedReportVertical | null> {
    return this.repository.findOne({
      where: {
        name: ILike(`%${name}%`),
      },
    })

  }
}

