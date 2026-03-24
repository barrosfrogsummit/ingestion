import Advertiser from 'src/app/domain/interfaces/dtos/advertiser';
import AdvertiserCampaign from 'src/app/domain/interfaces/dtos/advertiser.campaign';
import { DailyDataRow } from '../../external/dv360.service';

export default interface IDv360Service {
  getAllAdvertisers(): Promise<Advertiser[]>;
  getAllAdvertiserCampaignsById(
    advertiserId: string,
  ): Promise<AdvertiserCampaign[]>;
  getSimpleDailyData(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<DailyDataRow[]>;
}
