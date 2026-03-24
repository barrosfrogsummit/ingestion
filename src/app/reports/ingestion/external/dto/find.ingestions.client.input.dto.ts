import { Type } from 'class-transformer'
import { IsOptional, IsString, Min } from 'class-validator'
import PartialClass from 'src/domain/base/partial'

export default class FindIngestionClientInputDto extends PartialClass {
  @IsOptional()
  @Type(() => Number)
  @Min(1, { message: 'itemsPerPage deve ser pelo menos 1' })
  itemsPerPage?: number

  @IsOptional()
  @Type(() => Number)
  @Min(1, { message: 'A página deve ser pelo menos 1' })
  page?: number

  @IsOptional()
  @IsString({ message: 'A ordenação deve ser um texto' })
  sort?: string

  @IsOptional()
  @IsString()
  name: string
}
