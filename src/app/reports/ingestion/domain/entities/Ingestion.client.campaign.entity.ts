import BaseEntity from 'src/app/financial/domain/entities/Base.entity'
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm'
import IngestionClient from './Ingestion.client.entity'
import IngestionCampaignMonth from './ingestion.campaign.month.entity'
import UnifiedReportObjective from 'src/app/reports/unified/domain/entity/unified.report.objective.entity'
import UnifiedReportVertical from 'src/app/reports/unified/domain/entity/unified.report.vertical.entity'

@Entity('reports_ingestion_clients_campaigns')
export default class IngestionClientCampaign extends BaseEntity {
  @Column({ name: 'external_id' })
  externalId: string

  @Column({ type: 'varchar', length: 255 })
  name: string

  @Column({ type: 'datetime', name: 'last_sync' })
  lastSync: Date

  @ManyToOne(() => IngestionClient, (client) => client.campaigns)
  @JoinColumn({ name: 'client_id' })
  client: IngestionClient

  @OneToMany(() => IngestionCampaignMonth, (month) => month.campaign)
  months: IngestionCampaignMonth[]

  @ManyToOne(() => UnifiedReportObjective, { nullable: true })
  @JoinColumn({ name: 'objective_id' })
  objective?: UnifiedReportObjective

  @ManyToOne(() => UnifiedReportVertical, { nullable: true })
  @JoinColumn({ name: 'vertical_id' })
  vertical?: UnifiedReportVertical

  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    name: 'media_percentage',
    nullable: true,
    default: null,
  })
  mediaPercentage?: number
}
