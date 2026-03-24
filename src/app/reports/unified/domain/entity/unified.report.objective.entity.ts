import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'

@Entity('reports_unified_campaigns_objectives')
export default class UnifiedReportObjective {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number

  @Column({ name: 'name', unique: true })
  name: string

  @CreateDateColumn({ name: 'created_at' })
  readonly createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  readonly updatedAt: Date
}
