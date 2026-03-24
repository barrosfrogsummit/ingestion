import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('conversion_event')
export class ConversionEvent {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'conversion_event_id' })
  conversionId: string;

  @Column({ name: 'name' })
  name: string;
}
