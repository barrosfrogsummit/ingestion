import {
  DeepPartial,
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  Repository,
  UpdateResult,
  DeleteResult,
  SaveOptions,
  ObjectLiteral,
} from 'typeorm'
import IBaseRepository from '../../domain/interfaces/base.repository.interface'

export default class BaseRepository<T extends ObjectLiteral>
  implements IBaseRepository<T>
{
  constructor(protected readonly repository: Repository<T>) {}

  // CREATE
  async save(entities: DeepPartial<T>[], options?: SaveOptions): Promise<T[]> {
    return this.repository.save(entities, options)
  }

  async saveOne(entity: DeepPartial<T>, options?: SaveOptions): Promise<T> {
    return this.repository.save(entity, options)
  }

  // READ
  async find(options?: FindManyOptions<T>): Promise<T[]> {
    return this.repository.find(options)
  }

  async findAll(): Promise<T[]> {
    return await this.repository.find()
  }

  async findOne(options: FindOneOptions<T>): Promise<T | null> {
    return this.repository.findOne(options)
  }

  async findBy(where: FindOptionsWhere<T>): Promise<T[]> {
    return this.repository.findBy(where)
  }

  async findOneBy(where: FindOptionsWhere<T>): Promise<T | null> {
    return this.repository.findOneBy(where)
  }

  async findAndCount(options?: FindManyOptions<T>): Promise<[T[], number]> {
    return this.repository.findAndCount(options)
  }

  async count(where?: FindOptionsWhere<T>): Promise<number> {
    return this.repository.count({ where })
  }

  // UPDATE
  async update(
    id: number | string,
    partialEntity: DeepPartial<T>,
  ): Promise<UpdateResult> {
    return this.repository.update(id, partialEntity as any)
  }

  async upsert(
    entities: DeepPartial<T>[],
    conflictPaths: (keyof T)[],
  ): Promise<void> {
    await this.repository.upsert(entities as any, conflictPaths as string[])
  }

  // DELETE
  async softDelete(id: number | string): Promise<UpdateResult> {
    return this.repository.softDelete(id)
  }

  async restore(id: number | string): Promise<UpdateResult> {
    return this.repository.restore(id)
  }

  async delete(id: number | string): Promise<DeleteResult> {
    return await this.repository.delete(id)
  }

  // OUTROS
  async exists(where: FindOptionsWhere<T>): Promise<boolean> {
    const count = await this.repository.count({ where })
    return count > 0
  }

  async clear(): Promise<void> {
    return this.repository.clear()
  }
}
