import PartialClass from 'src/domain/base/partial'

export default class GetUnifiedReportUseCaseInput extends PartialClass {
  id: number
  startDate: Date
  endDate: Date
}
