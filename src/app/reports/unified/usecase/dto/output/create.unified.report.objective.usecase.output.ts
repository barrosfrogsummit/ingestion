import UnifiedReportObjective from '../../../domain/entity/unified.report.objective.entity'

export default class CreateUnifiedReportObjectiveUseCaseOutput {
  id: number
  name: string
  createdAt: Date
  updatedAt: Date

  constructor(objective: UnifiedReportObjective) {
    this.id = objective.id
    this.name = objective.name
    this.createdAt = objective.createdAt
    this.updatedAt = objective.updatedAt
  }
}

