import { IsNotEmpty, IsString } from 'class-validator'
import PartialClass from 'src/domain/base/partial'

export default class CreateUnifiedReportObjectiveDto extends PartialClass {
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  @IsString({ message: 'O nome deve ser uma string' })
  name: string
}

