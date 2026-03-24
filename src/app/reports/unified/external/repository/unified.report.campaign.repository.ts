import { Injectable } from '@nestjs/common'
import BaseRepository from 'src/app/financial/external/repositories/base.repository'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import UnifiedReportCampaign from '../../domain/entity/unified.report.campaign.entity'
import IUnifiedReportCampaignRepository from '../../domain/interface/repository/unified.report.campaign.repository.interface'

@Injectable()
export default class UnifiedReportCampaignRepository
  extends BaseRepository<UnifiedReportCampaign>
  implements IUnifiedReportCampaignRepository
{
  constructor(
    @InjectRepository(UnifiedReportCampaign)
    protected readonly repository: Repository<UnifiedReportCampaign>,
  ) {
    super(repository)
  }
}
