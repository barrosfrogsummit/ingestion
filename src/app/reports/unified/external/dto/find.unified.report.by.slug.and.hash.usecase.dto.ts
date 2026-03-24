import { Transform } from 'class-transformer'
import { IsArray, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator'
import PartialClass from 'src/domain/base/partial'
import { ChartType } from '../../usecase/enums/chart.type.enum'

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

const transformToNumberArrayOrEmpty = (value: unknown): number[] => {
  const arr = transformToNumberArray(value)
  return Array.isArray(arr) ? arr : []
}

const transformToStringArray = (value: unknown): string[] => {
  if (!value) return []

  if (typeof value === 'string' && value.includes(',')) {
    return value.split(',').map((v) => v.trim())
  }

  if (typeof value === 'string') return [value]

  if (Array.isArray(value)) return value.map((v) => v.toString())

  return []
}

export default class FindUnifiedReportBySlugAndHashUseCaseDto extends PartialClass {
  @IsOptional()
  @Transform(({ value }) => transformToStringArray(value))
  @IsArray()
  @IsString({ each: true })
  period: string[] = []

  @IsOptional()
  @Transform(({ value }) => transformToNumberArrayOrEmpty(value))
  @IsArray()
  @IsNumber({}, { each: true })
  objectiveIds: number[] = []

  @IsOptional()
  @Transform(({ value }) => transformToNumberArrayOrEmpty(value))
  @IsArray()
  @IsNumber({}, { each: true })
  verticalIds: number[] = []

  @IsOptional()
  @Transform(({ value }) => transformToNumberArrayOrEmpty(value))
  @IsArray()
  @IsNumber({}, { each: true })
  platformIds: number[] = []

  @IsOptional()
  @Transform(({ value }) => transformToNumberArrayOrEmpty(value))
  @IsArray()
  @IsNumber({}, { each: true })
  campaignIds: number[] = []

  @IsOptional()
  @Transform(({ value }) => transformToNumberArrayOrEmpty(value))
  @IsArray()
  @IsNumber({}, { each: true })
  clientIds: number[] = []

  @IsOptional()
  @IsEnum(ChartType)
  chartType?: ChartType
}
