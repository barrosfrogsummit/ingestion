import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConversionEvent } from 'src/domain/entities/conversion.event.entity';
import { IConversionEventRepository } from 'src/domain/interfaces/repositories/conversion.event.repository.interface';
import { Repository } from 'typeorm';

@Injectable()
export class ConversionEventRepository implements IConversionEventRepository {
  @InjectRepository(ConversionEvent)
  private repository: Repository<ConversionEvent>;

  private readonly logger = new Logger(ConversionEventRepository.name);

  async get(data: Partial<ConversionEvent>): Promise<ConversionEvent> {
    this.logger.log('Starting get with data', data);
    return await this.repository.findOne({ where: { ...data } });
  }

  async getAll(): Promise<ConversionEvent[]> {
    return await this.repository.find();
  }
}
