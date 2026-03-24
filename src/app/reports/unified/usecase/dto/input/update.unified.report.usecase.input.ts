import UpdateUnifiedReportUseCaseDto from '../../../external/dto/update.unified.report.usecase.dto'

export default class UpdateUnifiedReportUseCaseInput extends UpdateUnifiedReportUseCaseDto {
  id: number
  constructor(data: UpdateUnifiedReportUseCaseInput) {
    super(data)
    this.id = data.id
  }
}
