import { ConversionEvent } from 'src/domain/entities/conversion.event.entity';

export interface IConversionEventRepository {
  get(data: Partial<ConversionEvent>): Promise<ConversionEvent>;
  getAll(): Promise<ConversionEvent[]>;
}
