import {
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'

@Entity()
export default class BaseEntity {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number

  @CreateDateColumn({ name: 'created_at' })
  readonly createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  readonly updatedAt: Date

  @DeleteDateColumn({ select: false , name: 'deleted_at'})
  readonly deletedAt: Date
}
