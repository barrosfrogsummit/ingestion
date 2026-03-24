import { Transform, Type } from 'class-transformer'
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDate,
  IsDateString,
  isDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator'
import PartialClass from 'src/domain/base/partial'

class UnifiedReportCampaignDto {
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  campaignId: number

  @IsNumber()
  @IsOptional()
  objectiveId?: number

  @IsNumber()
  @IsOptional()
  midiaPercentage?: number

  @IsNumber()
  @IsOptional()
  verticalId?: number
}
class UnifiedReportSettingDto {
  @IsNumber()
  @IsNotEmpty()
  @Type(() => Number)
  settingId: number

  @IsNotEmpty()
  @IsBoolean()
  enabled: boolean
}

export default class CreateUnifiedReportUseCaseDto extends PartialClass {
  @IsString()
  @IsNotEmpty()
  name: string

  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => (value == '' ? null : value))
  startDate?: Date | null

  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => (value == '' ? null : value))
  endDate?: Date | null

  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1, { message: 'ao menos uma campanha é obrigatória.' })
  @Type(() => UnifiedReportCampaignDto)
  campaigns: UnifiedReportCampaignDto[]

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UnifiedReportSettingDto)
  settings: UnifiedReportSettingDto[]
}
