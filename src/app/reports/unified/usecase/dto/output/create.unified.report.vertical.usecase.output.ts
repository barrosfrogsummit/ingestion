import UnifiedReportVertical from '../../../domain/entity/unified.report.vertical.entity'

export default class CreateUnifiedReportVerticalUseCaseOutput {
  id: number
  name: string
  createdAt: Date
  updatedAt: Date

  constructor(vertical: UnifiedReportVertical) {
    this.id = vertical.id
    this.name = vertical.name
    this.createdAt = vertical.createdAt
    this.updatedAt = vertical.updatedAt
  }
}

