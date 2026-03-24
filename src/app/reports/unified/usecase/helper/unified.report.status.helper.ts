import { UnifiedReportStatus } from '../enums/unified.report.status.enum'

export default class UnifiedReportStatusHelper {
  static getStatus(
    startDate: Date,
    endDate: Date,
    currentDate: Date = new Date(),
  ): UnifiedReportStatus {
    currentDate.setHours(0, 0, 0, 0)
    startDate.setHours(0, 0, 0, 0)
    endDate.setHours(0, 0, 0, 0)

    if (currentDate < startDate) {
      return UnifiedReportStatus.NOT_STARTED
    }
    if (currentDate > endDate) {
      return UnifiedReportStatus.FINISHED
    }
    return UnifiedReportStatus.IN_PROGRESS
  }
}
