import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from 'typeorm'

import BaseEntity from 'src/app/financial/domain/entities/Base.entity'
import UnifiedReport from './unified.report.entity'
import IngestionClientCampaign from 'src/app/reports/ingestion/domain/entities/Ingestion.client.campaign.entity'
import UnifiedReportObjective from './unified.report.objective.entity'

@Entity('reports_unified_campaigns')
export default class UnifiedReportCampaign extends BaseEntity {
  @ManyToOne(() => UnifiedReport, (report) => report.campaigns)
  @JoinColumn({ name: 'unified_report_id' })
  unifiedReport: UnifiedReport

  @Column({ name: 'campaign_id', type: 'int' })
  campaignId: number

  @ManyToOne(() => UnifiedReportObjective)
  @JoinColumn({
    name: 'objective_id',
  })
  objective: UnifiedReportObjective


  @OneToOne(() => IngestionClientCampaign)
  @JoinColumn({
    name: 'campaign_id',
    referencedColumnName: 'id',
  })
  ingestionCampaign: IngestionClientCampaign
}
