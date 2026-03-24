import { Column, Entity, OneToMany } from 'typeorm'

import BaseEntity from 'src/app/financial/domain/entities/Base.entity'
import UnifiedReportCampaign from './unified.report.campaign.entity'
import UnifiedReportSetting from './unified.report.setting.entity'

@Entity('reports_unified')
export default class UnifiedReport extends BaseEntity {
  @Column({ name: 'name' })
  name: string

  @Column({ type: 'date', name: 'start_date', nullable: true })
  startDate: Date

  @Column({ type: 'date', name: 'end_date', nullable: true })
  endDate: Date

  @Column({
    name: 'hash',
    unique: true,
    length: 255,
  })
  hash: string

  @Column({
    name: 'url',
    length: 2048,
  })
  url: string

  @OneToMany(
    () => UnifiedReportCampaign,
    (reportCampaign) => reportCampaign.unifiedReport,
    { eager: true, cascade: ['insert', 'update'] },
  )
  campaigns: UnifiedReportCampaign[]

  @OneToMany(
    () => UnifiedReportSetting,
    (reportSetting) => reportSetting.unifiedReport,
    { eager: true, cascade: ['insert', 'update'] },
  )
  settings: UnifiedReportSetting[]
}
