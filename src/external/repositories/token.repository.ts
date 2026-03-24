import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ITokenRepository } from 'src/domain/interfaces/repositories/token.repository.interface';
import { Token } from 'src/domain/entities/token.entity';

@Injectable()
export class TokenRepository implements ITokenRepository {
  constructor(
    @InjectRepository(Token)
    private tokenRepository: Repository<Token>,
  ) {}

  async findAll(): Promise<Token[]> {
    return await this.tokenRepository.find();
  }

  async findByKey(key: string): Promise<Token> {
    return await this.tokenRepository.findOne({ where: { key } });
  }

  async findById(id: number): Promise<Token> {
    return await this.tokenRepository.findOne({ where: { id } });
  }

  async updateById(id: number, value: string): Promise<Token> {
    await this.tokenRepository.update(
      { id },
      { token: value, updatedAt: new Date() },
    );
    return await this.findById(id);
  }
}
