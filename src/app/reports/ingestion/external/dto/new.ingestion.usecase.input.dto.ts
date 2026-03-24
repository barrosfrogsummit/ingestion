import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator'
import PartialClass from 'src/domain/base/partial'

export class NewIngestionUseCaseInputDto extends PartialClass {
  @IsNumber()
  @IsNotEmpty()
  platformId: number

  @IsString()
  @IsNotEmpty()
  externalId: string

  @IsString()
  @IsOptional()
  clientName: string
}
