import { IsNumber, Min, Max } from 'class-validator'

export default class UpdateIngestionCampaignDto {
  @IsNumber()
  objectiveId: number

  @IsNumber()
  verticalId: number

  @IsNumber()
  @Min(0)
  @Max(100)
  mediaPercentage: number
}

