import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'
import IngestionCampaignMonth from './ingestion.campaign.month.entity'

@Entity('reports_ingestion_campaigns_months_data')
export default class IngestionCampaignMonthData {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ name: 'day', type: 'int' })
  day: number

  @Column({ name: 'month', type: 'int' })
  month: number

  @Column({ name: 'year', type: 'int' })
  year: number

  @Column({ name: 'clicks', type: 'int', default: 0 })
  clicks: number

  @Column({ name: 'impressions', type: 'int', default: 0 })
  impressions: number

  @Column({ name: 'spent', type: 'decimal', precision: 10, scale: 2, default: 0, nullable: true })
  spent: number

  @Column({ name: 'conversions', type: 'int', default: 0, nullable: true })
  conversions: number

  @Column({ name: 'link_clicks', type: 'int', default: 0, nullable: true })
  linkClicks: number

  @Column({ name: 'registrations', type: 'int', default: 0, nullable: true })
  registrations: number

  @Column({ name: 'reach', type: 'int', default: 0, nullable: true })
  reach: number

  @Column({ name: 'engagement', type: 'int', default: 0, nullable: true })
  engagement: number

  @Column({ name: 'post_engagement', type: 'int', default: 0, nullable: true })
  postEngagement: number

  @Column({ name: 'views', type: 'int', default: 0, nullable: true })
  views: number

  @Column({ name: 'thruplays', type: 'int', default: 0, nullable: true })
  thruplays: number

  @Column({ name: 'views_6s', type: 'int', default: 0, nullable: true })
  views6s: number

  @Column({ name: 'listens_100', type: 'int', default: 0, nullable: true })
  listens100: number

  @Column({ name: 'true_view_views', type: 'int', default: 0, nullable: true })
  trueViewViews: number

  @Column({ name: 'completed_views', type: 'int', default: 0 })
  completedViews: number

  @Column({ name: 'completed_viewable_impressions', type: 'int', default: 0 })
  completedViewableImpressions: number

  @Column({ name: 'lifts', type: 'int', default: 0, nullable: true })
  lifts: number

  @Column({ name: 'plays', type: 'int', default: 0, nullable: true })
  plays: number

  @ManyToOne(
    () => IngestionCampaignMonth,
    (campaignMonth) => campaignMonth.data,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'month_id' })
  campaignMonth: IngestionCampaignMonth

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date
}
