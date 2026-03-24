import UpdateUnifiedReportDefaultSettingsUseCaseDto from '../../../external/dto/update.unified.report.default.settings.usecase.dto'

export default class UpdateUnifiedReportDefaultSettingsUseCaseInput extends UpdateUnifiedReportDefaultSettingsUseCaseDto {
  id: number

  constructor(data: Partial<UpdateUnifiedReportDefaultSettingsUseCaseInput>) {
    super(data)
    Object.assign(this, data)
  }
}
