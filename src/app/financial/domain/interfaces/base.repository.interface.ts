import {
  DeepPartial,
  FindManyOptions,
  FindOneOptions,
  FindOptionsWhere,
  UpdateResult,
  DeleteResult,
  SaveOptions,
  ObjectLiteral,
} from 'typeorm'

export default interface IBaseRepository<T extends ObjectLiteral> {
  // CREATE
  save(entities: DeepPartial<T>[], options?: SaveOptions): Promise<T[]>
  saveOne(entity: DeepPartial<T>, options?: SaveOptions): Promise<T>
  upsert(entities: DeepPartial<T>[], conflictPaths: (keyof T)[]): Promise<void>

  // READ
  find(options?: FindManyOptions<T>): Promise<T[]>
  findOne(options: FindOneOptions<T>): Promise<T | null>
  findBy(where: FindOptionsWhere<T>): Promise<T[]>
  findOneBy(where: FindOptionsWhere<T>): Promise<T | null>
  findAndCount(options?: FindManyOptions<T>): Promise<[T[], number]>
  count(where?: FindOptionsWhere<T>): Promise<number>
  exists(where: FindOptionsWhere<T>): Promise<boolean>
  findAll(): Promise<T[]>

  // UPDATE
  update(
    id: number | string,
    partialEntity: DeepPartial<T>,
  ): Promise<UpdateResult>

  // DELETE
  softDelete(id: number | string): Promise<UpdateResult>
  restore(id: number | string): Promise<UpdateResult>
  delete(id: number | string): Promise<DeleteResult>
  clear(): Promise<void>
}
