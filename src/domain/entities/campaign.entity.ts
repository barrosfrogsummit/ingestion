import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { Platform } from './platform.entity'
import { Objective } from './objective.entity'
import { ColumnNumericTransformer } from '../transformers/column.numeric.transform'
import { Client } from './client.entity'
import { Type } from './type.entity'

@Entity('campaign')
export class Campaign {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ name: 'created_by_user_id' })
  createdByUserId: number

  @Column({ name: 'platform_id' })
  platformId: number

  @ManyToOne(() => Platform, (platform) => platform.campaigns)
  @JoinColumn({ name: 'platform_id' })
  platform: Platform

  @ManyToOne(() => Type, (type) => type.campaigns)
  @JoinColumn({ name: 'type_id' })
  type: Type

  @Column({ name: 'ad_type_id', nullable: true })
  adTypeId: number

  @Column({ name: 'objective_id' })
  objectiveId: number

  @ManyToOne(() => Objective, (objective) => objective.campaigns)
  @JoinColumn({ name: 'objective_id' })
  objective: Objective

  @Column({ name: 'company_id', nullable: true })
  companyId: number

  @Column({ name: 'aggregator_company_id', nullable: true })
  aggregatorCompanyId: number

  @ManyToOne(() => Client, (client) => client.campaigns)
  @JoinColumn({ name: 'client_id' })
  client: Client

  @Column({ name: 'pi', nullable: true })
  pi?: string

  @Column({ name: 'name' })
  name: string

  @Column('decimal', {
    precision: 10,
    scale: 2,
    name: 'budget',
    transformer: ColumnNumericTransformer.getInstance(),
  })
  budget: number

  @Column('decimal', {
    precision: 10,
    scale: 2,
    name: 'dollar_exchange_rate',
    nullable: true,
    default: null,
    transformer: ColumnNumericTransformer.getInstance(),
  })
  dollarExchangeRate?: number

  @Column('decimal', {
    precision: 5,
    scale: 2,
    name: 'midia_percentage',
    transformer: ColumnNumericTransformer.getInstance(),
  })
  midiaPercentage: number

  @Column('decimal', {
    precision: 5,
    scale: 2,
    name: 'contracted_impressions',
    transformer: ColumnNumericTransformer.getInstance(),
  })
  contractedImpressions: number

  @Column({ name: 'dispatches_contracted', type: 'int', nullable: true })
  dispatchesContracted?: number | null

  @Column({ name: 'hubspot_id' })
  hubspotId: string

  @Column({ name: 'hubspot_name' })
  hubspotName: string

  @Column({ name: 'platform_name' })
  platformName: string

  @Column({ name: 'platform_campaign_id' })
  platformCampaignId: string

  @Column({ name: 'platform_company_id' })
  platformCompanyId: string

  @Column({ name: 'atendimento_cs', nullable: true })
  atendimentoCs?: string

  @Column({ name: 'conversion_event_id' })
  conversionEventId: string

  @Column({ name: 'pdf_name' })
  pdfName: string

  @Column({ name: 'client_pdf_name' })
  clientPdfName: string

  @Column({ name: 'url' })
  url: string

  @Column({ name: 'hash' })
  hash: string

  @Column({ name: 'views' })
  views: number

  @Column('date', { name: 'start_date', nullable: false })
  startDate: Date

  @Column('date', { name: 'end_date', nullable: false })
  endDate: Date

  @Column({ name: 'created_at' })
  createdAt: Date

  @Column({ name: 'updated_at' })
  updatedAt: Date

  @Column({ name: 'is_deleted' })
  isDeleted: boolean

  @Column({ name: 'edited_by_user_id', nullable: true })
  editedByUserId: number | null

  @Column({ name: 'group_id', nullable: true })
  groupId: number | null

  @Column({ name: 'video_url', nullable: true, type: 'varchar' })
  videoUrl?: string | null

  @Column({ name: 'push_excel_url', nullable: true, type: 'varchar' })
  pushExcelUrl?: string | null
}
