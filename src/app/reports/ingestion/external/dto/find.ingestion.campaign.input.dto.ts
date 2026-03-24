import { Type } from 'class-transformer'
import { IsOptional, IsString, IsNumber } from 'class-validator'
import PartialClass from 'src/domain/base/partial'

export default class FindIngestionCampaignUseCaseInputDto extends PartialClass {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  itemsPerPage?: number

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  page?: number

  @IsOptional()
  @IsString({ message: 'A ordenação deve ser um texto' })
  sort?: string

  @IsOptional()
  startDate?: string

  @IsOptional()
  endDate?: string
}
