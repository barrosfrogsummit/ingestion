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
import IngestionCampaignMonthData from './ingestion.campaign.month.data.entity'

@Entity('reports_ingestion_campaigns_months')
export default class IngestionCampaignMonth {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number

  @Column({ name: 'month' })
  month: number

  @Column({ name: 'year' })
  year: number

  @ManyToOne(() => IngestionClientCampaign, (client) => client.months)
  @JoinColumn({ name: 'campaign_id' })
  campaign: IngestionClientCampaign
  
  @OneToMany(() => IngestionCampaignMonthData, (data) => data.campaignMonth)
  data: IngestionCampaignMonthData[]

  @Column({ name: 'last_sync' })
  lastSync: Date

  @CreateDateColumn({ name: 'created_at' })
  readonly createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  readonly updatedAt: Date
}
