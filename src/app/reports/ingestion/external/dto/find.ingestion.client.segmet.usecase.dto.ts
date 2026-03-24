import { Type } from 'class-transformer'
import { IsOptional, IsNumber, IsString } from 'class-validator'
import PartialClass from 'src/domain/base/partial'

export default class FindIngestionClientSegmentUseCaseInputDto extends PartialClass {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  itemsPerPage?: number

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  page?: number

  @IsOptional()
  @IsString()
  name?: string

  @IsOptional()
  @IsString()
  sort?: string

  @IsOptional()
  @IsString()
  code?: string
}
