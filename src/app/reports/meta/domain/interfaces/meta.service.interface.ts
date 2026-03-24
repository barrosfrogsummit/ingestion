import Advertiser from 'src/app/domain/interfaces/dtos/advertiser'
import AdvertiserCampaign from 'src/app/domain/interfaces/dtos/advertiser.campaign'
import MetaCampaignMetrics from '../../dtos/get.meta.campaign.basic.response'
import { MetaDemographic } from '../../dtos/meta.demographic.response'
import DebugTokenResponse from '../../dtos/meta.token.debug.response'
import ConversionEvent from '../../usecases/dto/conversion.event'
import DailyReportMetrics from 'src/app/reports/campaign/usecases/dtos/daily.report.metrics'
import MetaAdSet from '../../dtos/meta.adset.response'
import { IAdsInsights } from '../../dtos/ads.insights.response'
import { IngestionMetaDailyData } from '../../ingestion/builders/meta.daily.data.ingestion.builder'

export default interface IMetaService {
  getAllAdvertisers(): Promise<Advertiser[]>
  getAllAdvertiserCampaignsById(
    advetiserId: string,
  ): Promise<AdvertiserCampaign[]>
  debugToken(inputToken: string): Promise<DebugTokenResponse>
  getCampaignMetrics(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<MetaCampaignMetrics>
  getAdSetGroup(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<MetaAdSet[]>
  getAdGroup(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<MetaAdSet[]>
  getPlatformGroup(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<MetaAdSet[]>
  getDemographicGroup(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<MetaDemographic[]>
  getDaily(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<DailyReportMetrics>
  getStateGroup(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<MetaAdSet[]>
  getAllConversionEvents(accountId: string): Promise<ConversionEvent[]>

  // Ingestion Methods added below 

  getSimpleDailyData(
    adAccountId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<IAdsInsights[]>

  getDailyData(
    adAccountId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<IngestionMetaDailyData[]>
}
