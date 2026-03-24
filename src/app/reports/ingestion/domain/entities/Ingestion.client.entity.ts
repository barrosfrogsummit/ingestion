import { Platform } from 'src/domain/entities/platform.entity'
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'
import IngestionClientCampaign from './Ingestion.client.campaign.entity'
import IngestionClientSegment from './ingestion.client.segment.entity'

@Entity('reports_ingestion_clients')
export default class IngestionClient {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number

  @ManyToOne(() => Platform, { eager: true })
  @JoinColumn({ name: 'platform_id' })
  platform: Platform

  @Column({ name: 'external_id' })
  externalId: string

  @Column({ name: 'client_name' })
  clientName: string

  @Column({ name: 'client_platform_name' })
  clientPlatformName: string

  @ManyToOne(() => IngestionClientSegment, { nullable: true })
  @JoinColumn({ name: 'segment_id' })
  segment?: IngestionClientSegment

  @CreateDateColumn({ name: 'created_at' })
  readonly createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  readonly updatedAt: Date

  @OneToMany(
    () => IngestionClientCampaign,
    (ingestionClientCampaign) => ingestionClientCampaign.client,
  )
  campaigns: IngestionClientCampaign[]
}
