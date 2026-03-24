import { Type } from 'class-transformer'
import { IsOptional, IsString } from 'class-validator'
import PartialClass from 'src/domain/base/partial'

export default class FindIngestionUseCaseInputDto extends PartialClass {
  @IsOptional()
  @Type(() => Number)
  itemsPerPage?: number

  @IsOptional()
  @Type(() => Number)
  page?: number

  @IsOptional()
  @IsString({ message: 'A ordenação deve ser um texto' })
  sort?: string

  @IsOptional()
  @IsString()
  clientName?: string = null

  @IsOptional()
  @IsString()
  platformId?: string = null
}
