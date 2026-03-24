import { Type } from 'class-transformer'
import { IsNumber, IsOptional, IsString } from 'class-validator'
import PartialClass from 'src/domain/base/partial'

export default class FindIngestionCampaignMonthUseCaseInputDto extends PartialClass {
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
}

