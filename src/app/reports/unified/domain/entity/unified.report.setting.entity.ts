import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import UnifiedReport from './unified.report.entity'
import UnifiedReportDefaultSetting from './unified.report.default.setting.entity'

@Entity('reports_unified_settings')
export default class UnifiedReportSetting {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number

  @Column({
    name: 'enabled',
    type: 'boolean',
    nullable: false,
  })
  enabled: boolean

  @ManyToOne(() => UnifiedReport, (report) => report.settings, {
    nullable: false,
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'report_id' })
  unifiedReport: UnifiedReport

  @ManyToOne(
    () => UnifiedReportDefaultSetting,
    (setting) => setting.reportSettings,
    { nullable: false, onDelete: 'CASCADE', onUpdate: 'CASCADE', eager: true },
  )
  @JoinColumn({ name: 'setting_id' })
  settings: UnifiedReportDefaultSetting
}
