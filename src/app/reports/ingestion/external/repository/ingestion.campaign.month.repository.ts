import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import BaseRepository from 'src/app/financial/external/repositories/base.repository'
import IngestionCampaignMonth from '../../domain/entities/ingestion.campaign.month.entity'
import IIngestionCampaignMonthRepository from '../../domain/interfaces/repository/ingestion.campaign.month.repository.interface'
import { In, Repository } from 'typeorm'

@Injectable()
export default class IngestionCampaignMonthRepository
  extends BaseRepository<IngestionCampaignMonth>
  implements IIngestionCampaignMonthRepository
{
  constructor(
    @InjectRepository(IngestionCampaignMonth)
    protected readonly repository: Repository<IngestionCampaignMonth>,
  ) {
    super(repository)
  }
  public async deleteByCampaignMonthIds(monthIds: number[]): Promise<void> {
    if (monthIds.length === 0) {
      return
    }

    await this.repository.delete({
      campaign: {
        id: In(monthIds),
      },
    })
  }
}
