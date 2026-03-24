import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm'
import UnifiedReportSetting from './unified.report.setting.entity'

@Entity('reports_unified_default_settings')
export default class UnifiedReportDefaultSetting {
  @PrimaryGeneratedColumn({ name: 'id' })
  id: number

  @Column({
    name: 'key',
    type: 'varchar',
    length: 255,
    unique: true,
    nullable: false,
  })
  key: string

  @Column({
    name: 'description',
    type: 'text',
    nullable: true,
  })
  description: string

  @Column({
    name: 'enabled',
    type: 'boolean',
    default: true,
    nullable: false,
  })
  enabled: boolean

  @OneToMany(
    () => UnifiedReportSetting,
    (reportSetting) => reportSetting.settings,
  )
  reportSettings: UnifiedReportSetting[]
}
