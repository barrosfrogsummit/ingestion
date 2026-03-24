import { Platform } from 'src/domain/entities/platform.entity'
import ReportMetricReponse from '../../dtos/report.metric.response'

export interface IPlatformRepository {
  getAll(loadRelations?: boolean): Promise<Platform[]>
  findById(id: number, loadRelations?: boolean): Promise<Platform>
  findOne(data: Partial<Platform>): Promise<Platform>
  update(input: Partial<Platform>): Promise<Platform>
  getReportsMetrics(): Promise<ReportMetricReponse[]>
}
