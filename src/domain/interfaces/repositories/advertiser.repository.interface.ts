import { AdvertiserEntity } from 'src/domain/entities/advertiser.entity';
import { FindManyOptions, FindOneOptions } from 'typeorm';

export interface IAdvertiserRepository {
  get(data: Partial<AdvertiserEntity> | FindOneOptions<AdvertiserEntity>): Promise<AdvertiserEntity>;
  findOne(data: FindOneOptions<AdvertiserEntity>): Promise<AdvertiserEntity>;
  create(data: Partial<AdvertiserEntity>): Promise<AdvertiserEntity>;
  find(options?: FindManyOptions<AdvertiserEntity>): Promise<AdvertiserEntity[]>
  update(data: Partial<AdvertiserEntity>): Promise<AdvertiserEntity>;
  findAndFilter(
    skip: number,
    take: number,
    name?: string,
  ): Promise<[AdvertiserEntity[], number]>;
  delete(id: number): Promise<void>;
}
