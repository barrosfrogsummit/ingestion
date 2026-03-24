import { IsNotEmpty, IsString, MaxLength } from 'class-validator'
import { Transform } from 'class-transformer'
import PartialClass from 'src/domain/base/partial'

export class CreateIngestionClientSegmentUseCaseDto extends PartialClass {
  @IsString()
  @IsNotEmpty({ message: 'Code is required' })
  @MaxLength(10, { message: 'Code must not exceed 10 characters' })
  @Transform(({ value }) => value?.toUpperCase().trim())
  code: string

  @IsString()
  @IsNotEmpty({ message: 'Name is required' })
  name: string
}
