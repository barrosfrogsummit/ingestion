import { Transform, Type } from 'class-transformer'
import { IsIn, IsNumber, IsOptional, IsString } from 'class-validator'
import { UnifiedReportStatus } from '../../usecase/enums/unified.report.status.enum'
import PartialClass from 'src/domain/base/partial'

const transformToNumberArray = (value: unknown): number[] | undefined => {
  if (value === undefined || value === null || value === '') {
    return undefined
  }

  const entries = Array.isArray(value) ? value : String(value).split(',')
  const numbers = entries
    .map((entry) => Number(String(entry).trim()))
    .filter((num) => !Number.isNaN(num))

  return numbers.length > 0 ? numbers : undefined
}

export const statusIdToEnumMap: Record<number, UnifiedReportStatus> = {
  [UnifiedReportStatus.NOT_STARTED]: UnifiedReportStatus.NOT_STARTED,
  [UnifiedReportStatus.IN_PROGRESS]: UnifiedReportStatus.IN_PROGRESS,
  [UnifiedReportStatus.FINISHED]: UnifiedReportStatus.FINISHED,
}

export const validStatusIds = Object.keys(statusIdToEnumMap).map(Number)
export default class ListUnifiedReportUseCaseDto extends PartialClass {
  @IsOptional()
  @Type(() => Number)
  itemsPerPage?: number

  @IsOptional()
  @Type(() => Number)
  page?: number

  @IsOptional()
  @Type(() => Date)
  startDate?: string

  @IsOptional()
  @Type(() => Date)
  endDate?: string

  @IsOptional()
  @IsString()
  name?: string

  @IsOptional()
  @Transform(({ value }) => transformToNumberArray(value))
  @IsNumber({}, { each: true })
  platformIds?: number[]

  @IsOptional()
  @Transform(({ value }) => transformToNumberArray(value))
  @IsNumber({}, { each: true })
  clientIds?: number[]

  @IsOptional()
  @Transform(({ value }) => transformToNumberArray(value))
  @IsIn(validStatusIds, { each: true })
  statusIds?: number[]

  @IsOptional()
  @IsString()
  reportUrl?: string
}
