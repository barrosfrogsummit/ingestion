import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import IngestionClient from '../../domain/entities/Ingestion.client.entity'
import { FindOneOptions, FindOptionsWhere, ILike, Repository } from 'typeorm'
import BaseFindInput from 'src/app/financial/domain/interfaces/base.find.input.interface'
import BaseFindOutput from 'src/app/financial/domain/interfaces/base.find.output.interface'
import { createOrderOptions } from 'src/app/helpers/filter.sort.helper'
import IIngestionClientRepository from '../../domain/interfaces/repository/ingestion.client.repository.interface'
import BaseRepository from 'src/app/financial/external/repositories/base.repository'

@Injectable()
export default class IngestionClientRepository
  extends BaseRepository<IngestionClient>
  implements IIngestionClientRepository
{
  constructor(
    @InjectRepository(IngestionClient)
    protected readonly repository: Repository<IngestionClient>,
  ) {
    super(repository)
  }

  async create(input: Partial<IngestionClient>): Promise<IngestionClient> {
    return this.repository.save(input)
  }

  async findWithFilterAndPagination(
    input: BaseFindInput<never>,
  ): Promise<BaseFindOutput<IngestionClient>> {
    const { sort } = input

    const maxLimit = 9999999
    const page = input.page || 1
    const itemsPerPage = input.itemsPerPage || 20
    const take = itemsPerPage
    const skip = (page - 1) * take
    const limit = Math.min(itemsPerPage, maxLimit)
    const { clientName, platformId } = input.filters || {}
    const order = createOrderOptions<IngestionClient>(sort, this.repository, {
      createdAt: 'ASC',
    })

    const where: FindOptionsWhere<IngestionClient> = {}

    if (clientName) {
      where.clientName = ILike(`%${clientName}%`)
    }
    if (platformId) {
      where.platform = { id: platformId }
    }
    const [items, total] = await this.repository.findAndCount({
      where,
      take: limit,
      skip,
      order,
      relations: ['segment'],
    })

    const pages = Math.ceil(total / limit)
    return {
      total,
      page,
      pages,
      itemsPerPage: limit,
      items,
    }
  }

  async findOne(
    input: FindOneOptions<IngestionClient>,
  ): Promise<IngestionClient | null> {
    return this.repository.findOne(input)
  }

  async findAll(): Promise<IngestionClient[]> {
    return await this.repository.find()
  }
}
