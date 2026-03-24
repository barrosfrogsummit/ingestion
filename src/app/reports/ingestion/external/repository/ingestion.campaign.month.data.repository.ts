import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import BaseRepository from 'src/app/financial/external/repositories/base.repository'
import { Repository } from 'typeorm'
import IngestionCampaignMonthData from '../../domain/entities/ingestion.campaign.month.data.entity'
import IIngestionCampaignMonthDataRepository from '../../domain/interfaces/repository/ingestion.campaign.month.data.repository.interface'

@Injectable()
export default class IngestionCampaignMonthDataRepository
  extends BaseRepository<IngestionCampaignMonthData>
  implements IIngestionCampaignMonthDataRepository
{
  constructor(
    @InjectRepository(IngestionCampaignMonthData)
    protected readonly repository: Repository<IngestionCampaignMonthData>,
  ) {
    super(repository)
  }

}
