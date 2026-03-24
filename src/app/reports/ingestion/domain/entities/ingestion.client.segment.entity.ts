import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'

@Entity('reports_ingestion_clients_segments')
export default class IngestionClientSegment {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number

  @Column({ name: 'code', unique: true, length: 10 })
  code: string

  @Column({ name: 'name', unique: true })
  name: string

  @CreateDateColumn({ name: 'created_at' })
  readonly createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  readonly updatedAt: Date
}
