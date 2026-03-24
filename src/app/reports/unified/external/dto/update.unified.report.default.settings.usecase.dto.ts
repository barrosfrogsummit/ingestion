import { IsBoolean, IsNotEmpty } from 'class-validator'
import PartialClass from 'src/domain/base/partial'

export default class UpdateUnifiedReportDefaultSettingsUseCaseDto extends PartialClass {
  @IsNotEmpty()
  @IsBoolean()
  enabled?: boolean
}
