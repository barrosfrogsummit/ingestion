import { Token } from 'src/domain/entities/token.entity';

export interface ITokenRepository {
  findAll(): Promise<Token[]>;
  findByKey(key: string): Promise<Token>;
  findById(id: number): Promise<Token>;
  updateById(id: number, value: string): Promise<Token>;
}
