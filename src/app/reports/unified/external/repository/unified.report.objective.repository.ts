import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import BaseRepository from 'src/app/financial/external/repositories/base.repository'
import { ILike, Repository } from 'typeorm'
import UnifiedReportObjective from '../../domain/entity/unified.report.objective.entity'
import IUnifiedReportObjectiveRepository from '../../domain/interface/repository/unified.report.objective.repository.interface'
import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'
import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import { createOrderOptions } from 'src/app/helpers/filter.sort.helper'
import FindUnifiedReportObjectiveFiltersInterface from '../../domain/interface/find.unified.report.objective.filters.interface'

@Injectable()
export default class UnifiedReportObjectiveRepository
  extends BaseRepository<UnifiedReportObjective>
  implements IUnifiedReportObjectiveRepository {
  constructor(
    @InjectRepository(UnifiedReportObjective)
    protected readonly repository: Repository<UnifiedReportObjective>,
  ) {
    super(repository)
  }

  async findAndFilter(
    input: BaseFindInput<FindUnifiedReportObjectiveFiltersInterface>,
  ): Promise<BaseFindOutput<UnifiedReportObjective>> {
    const { sort, page = 1, itemsPerPage = 20, filters } = input
    const { name } = filters || {}

    const skip = (page - 1) * itemsPerPage

    const queryBuilder = this.repository.createQueryBuilder(
      'unifiedReportObjective',
    )

    if (name) {
      queryBuilder.andWhere({
        name: ILike(`%${name}%`),
      })
    }

    const order = createOrderOptions<UnifiedReportObjective>(
      sort,
      this.repository,
      {
        name: 'ASC',
      },
    )
    for (const key in order) {
      queryBuilder.addOrderBy(`unifiedReportObjective.${key}`, order[key])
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

  async findByName(name: string): Promise<UnifiedReportObjective | null> {
    return this.repository.findOne({
      where: { name },
    })
  }

  async findByNameInsensitive(
    name: string,
  ): Promise<UnifiedReportObjective | null> {
    return this.repository.findOne({
      where: {
        name: ILike(`%${name}%`),
      },
    })
  }
}

