import PartialClass from "src/domain/base/partial"

export default class DeleteUnifiedReportUseCaseOutput extends PartialClass{
  message: string
  id: number
  deleteat: Date
}
