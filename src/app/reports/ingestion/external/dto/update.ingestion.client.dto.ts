import { IsNumber } from 'class-validator'

export default class UpdateIngestionClientDto {
  @IsNumber()
  segmentId: number
}

