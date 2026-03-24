import Advertiser from 'src/app/domain/interfaces/dtos/advertiser'
import AdvertiserCampaign from 'src/app/domain/interfaces/dtos/advertiser.campaign'
import IMetaService from '../domain/interfaces/meta.service.interface'
import * as adsSdk from 'facebook-nodejs-business-sdk'
import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common'
import DebugTokenResponse from '../dtos/meta.token.debug.response'
import MetaCampaignMetrics from '../dtos/get.meta.campaign.basic.response'
import { MetaDemographic } from '../dtos/meta.demographic.response'
import MetaHelper from '../helpers/meta.helper'
import ConversionEvent from '../usecases/dto/conversion.event'
import MetaFieldsHelper from '../helpers/meta.fields.helper'
import DailyReportMetrics from '../../campaign/usecases/dtos/daily.report.metrics'
import MetaParamsHelper from '../helpers/meta.params.helper'
import { IAdsInsights } from '../dtos/ads.insights.response'
import MetaAdResponse from '../dtos/meta.ad.response'
import MetaAdSetResponse from '../dtos/meta.adset.response'
import MetaPlatformResponse from '../dtos/meta.platform-metrics.response'
import AdBuilder from '../builders/ad.builder'
import PlatformBuilder from '../builders/platform.builder'
import AdSetBuilder from '../builders/adset.builder'
import MetaDemographicBuilder from '../builders/demographic.builder'
import DailyMetricsBuilder from '../builders/daily-metrics.builder'
import MetaAuthService from './meta-auth.service'
import IMetaGateway from '../domain/interfaces/meta.repository.interface'
import { MetaGatewayToken } from '../meta.tokens'
import StateBuilder from '../builders/state.build'
import MetaDailyDataIngestionBuilder, { IngestionMetaDailyData } from '../ingestion/builders/meta.daily.data.ingestion.builder'

@Injectable()
export default class MetaService implements IMetaService, OnModuleInit {
  private readonly logger = new Logger(MetaService.name)
  private defaultRequestLimit = 9999

  constructor(
    @Inject(MetaGatewayToken)
    private readonly metaGateway: IMetaGateway,
    private readonly metaAuthService: MetaAuthService,
  ) {}
  async onModuleInit() {
    await this.metaAuthService.onModuleInit()
  }

  async getAllAdvertisers(): Promise<Advertiser[]> {
    this.logger.log('Delegating to MetaGateway: getAllAdvertisers')
    return this.metaGateway.getAllAdvertisers()
  }

  async getAllAdvertiserCampaignsById(
    advertiserId: string,
  ): Promise<AdvertiserCampaign[]> {
    this.logger.log(
      `Delegating to MetaGateway: getAllAdvertiserCampaignsById for id=${advertiserId}`,
    )
    return this.metaGateway.getAllAdvertiserCampaignsById(advertiserId)
  }

  async getAllConversionEvents(accountId: string): Promise<ConversionEvent[]> {
    this.logger.log(
      `Delegating to MetaGateway: getAllConversionEvents for accountId=${accountId}`,
    )
    return this.metaGateway.getAllConversionEvents(accountId)
  }

  async debugToken(inputToken: string): Promise<DebugTokenResponse> {
    this.logger.log('Delegating to MetaAuthService: debugToken')
    return this.metaAuthService.debugToken(inputToken)
  }

  async getCampaignMetrics(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<MetaCampaignMetrics> {
    this.logger.log(
      `Starting getCampaignMetrics | adAccountId=${adAccountId}, conversionEventId=${conversionEventId}, start=${startDate.toISOString()}, end=${endDate.toISOString()}`,
    )
    try {
      const start = performance.now()
      const adAccount = new adsSdk.AdAccount(adAccountId)
      const params = MetaParamsHelper.getParams(
        startDate,
        endDate,
        this.defaultRequestLimit,
        'campaign',
      )
      const fields = MetaFieldsHelper.getMetricsFields()

      const data = await adAccount.getInsights(fields, params)
      const firstData = data[0] ?? {}

      const result = new MetaCampaignMetrics(firstData, conversionEventId)
      const end = performance.now()
      this.logger.log(
        `Successfully fetched getCampaignMetrics  | duration=${(end - start).toFixed(2)}ms`,
      )
      return result
    } catch (error) {
      this.logger.error('Error fetching insights on getCampaignMetrics:', error)
    }
  }

  async getAdSetGroup(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<MetaAdSetResponse[]> {
    this.logger.log(
      `Starting getAdSetGroup | adAccountId=${adAccountId}, conversionEventId=${conversionEventId}, start=${startDate.toISOString()}, end=${endDate.toISOString()}`,
    )

    const start = performance.now()

    try {
      const adAccount = new adsSdk.AdAccount(adAccountId)

      const params = MetaParamsHelper.getParams(
        startDate,
        endDate,
        this.defaultRequestLimit,
        'adset',
      )
      const fields = MetaFieldsHelper.getAdSetFields()

      this.logger.debug('Fetching insights with params:', params)

      const cursor = await adAccount.getInsights(fields, params)
      
      const result = MetaHelper.buildInsights(
        cursor,
        conversionEventId,
        AdSetBuilder,
      )

      const end = performance.now()

      this.logger.log(
        `Successfully fetched Ad Set Group insights | count=${result.length} | duration=${(end - start).toFixed(2)}ms`,
      )

      return result
    } catch (error) {
      this.logger.error(
        `Error in getAdSetGroup | adAccountId=${adAccountId}`,
        error instanceof Error ? error.message : error,
      )
      throw new Error('Failed to fetch Ad Set Group insights')
    }
  }

  async getAdGroup(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<MetaAdResponse[]> {
    this.logger.log(
      `Starting getAdGroup | adAccountId=${adAccountId}, conversionEventId=${conversionEventId}, start=${startDate.toISOString()}, end=${endDate.toISOString()}`,
    )

    const start = performance.now()
    await this.metaAuthService.loadCredentials()

    try {
      const adAccount = new adsSdk.AdAccount(adAccountId)
      const params = MetaParamsHelper.getParams(
        startDate,
        endDate,
        this.defaultRequestLimit,
        'ad',
      )
      const fields = MetaFieldsHelper.getAdGroupFields()
      this.logger.debug('Fetching insights with params:', params)
      const cursor = await adAccount.getInsights(fields, params)

      const result = MetaHelper.buildInsights(
        cursor,
        conversionEventId,
        AdBuilder,
      )

      const end = performance.now()
      this.logger.log(
        `Successfully fetched Ad Group insights | count=${result.length} | duration=${(end - start).toFixed(2)}ms`,
      )

      return result
    } catch (error) {
      this.logger.error('Error fetching insights for Ad Group:', error)
      throw new Error('Failed to fetch Ad Group insights')
    }
  }

  async getPlatformGroup(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<MetaPlatformResponse[]> {
    this.logger.log(
      `Starting getPlatformGroup | adAccountId=${adAccountId}, conversionEventId=${conversionEventId}, start=${startDate.toISOString()}, end=${endDate.toISOString()}`,
    )

    const start = performance.now()

    try {
      const adAccount = new adsSdk.AdAccount(adAccountId)
      const params = MetaParamsHelper.getBreakdownHeaders(
        startDate,
        endDate,
        this.defaultRequestLimit,
        ['publisher_platform'],
      )

      const fields = MetaFieldsHelper.getPlatformFields()
      this.logger.debug('Fetching insights with params:', params)
      const cursor = await adAccount.getInsights(fields, params)

      const result = MetaHelper.buildInsights(
        cursor,
        conversionEventId,
        PlatformBuilder,
      )

      const end = performance.now()
      this.logger.log(
        `Successfully fetched Ad Group insights | count=${result.length} | duration=${(end - start).toFixed(2)}ms`,
      )

      return result
    } catch (error) {
      this.logger.error('Error fetching insights for getPlatformGroup:', error)
      throw new Error('Failed to fetch getPlatformGroup insights')
    }
  }

  async getStateGroup(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<MetaAdSetResponse[]> {
    this.logger.log(
      `Starting getStateGroup | adAccountId=${adAccountId}, conversionEventId=${conversionEventId}, start=${startDate.toISOString()}, end=${endDate.toISOString()}`,
    )

    const start = performance.now()

    try {
      const adAccount = new adsSdk.AdAccount(adAccountId)
      const params = MetaParamsHelper.getParams(
        startDate,
        endDate,
        this.defaultRequestLimit,
        'campaign',
        { breakdowns: ['region'] },
      )

      const fields = MetaFieldsHelper.getRegionFields()
      this.logger.debug('Fetching insights with params:', params)
      const cursor = await adAccount.getInsights(fields, params)

      const result = MetaHelper.buildInsights(
        cursor,
        conversionEventId,
        StateBuilder,
      )

      const end = performance.now()
      this.logger.log(
        `Successfully fetched getStateGroup | count=${result.length} | duration=${(end - start).toFixed(2)}ms`,
      )

      return result
    } catch (error) {
      this.logger.error('Error fetching insights for getStateGroup:', error)
      throw new Error('Failed to fetch getStateGroup insights')
    }
  }

  async getDemographicGroup(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<MetaDemographic[]> {
    this.logger.log(
      `Starting getDemographicGroup | adAccountId=${adAccountId}, conversionEventId=${conversionEventId}, start=${startDate.toISOString()}, end=${endDate.toISOString()}`,
    )
    const start = performance.now()

    try {
      const adAccount = new adsSdk.AdAccount(adAccountId)
      const params = MetaParamsHelper.getParams(
        startDate,
        endDate,
        this.defaultRequestLimit,
        'campaign',
        {
          breakdowns: ['age', 'gender'],
        },
      )
      const fields = MetaFieldsHelper.getPlatformFields()
      this.logger.debug('Fetching demographic insights with params:', params)
      const cursor = await adAccount.getInsights(fields, params)

      const allInsights: IAdsInsights[] = []
      for await (const insight of cursor) {
        allInsights.push(insight as IAdsInsights)
      }

      const result = MetaDemographicBuilder.build(allInsights)

      const end = performance.now()
      this.logger.log(
        `Successfully fetched Demographic Group | count=${result.length} | duration=${(end - start).toFixed(2)}ms`,
      )

      return result
    } catch (error) {
      this.logger.error('Error in getDemographicGroup:', error)
      throw new Error(`Failed to fetch demographic insights: ${error.message}`)
    }
  }

  async getDaily(
    adAccountId: string,
    conversionEventId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<DailyReportMetrics> {
    this.logger.log(
      `Starting getDaily | adAccountId=${adAccountId}, conversionEventId=${conversionEventId}, start=${startDate.toISOString()}, end=${endDate.toISOString()}`,
    )
    const start = performance.now()
    try {
      const params = MetaParamsHelper.getParams(
        startDate,
        endDate,
        this.defaultRequestLimit,
        'campaign',
        { time_increment: 1 },
      )

      const adAccount = new adsSdk.AdAccount(adAccountId)

      this.logger.debug('Fetching insights with params:', params)
      const cursor = await adAccount.getInsights(
        MetaFieldsHelper.getDailyFields(),
        params,
      )

      const allInsights: IAdsInsights[] = []
      for await (const insight of cursor) {
        allInsights.push(insight as IAdsInsights)
      }

      const result = DailyMetricsBuilder.build(allInsights, conversionEventId)

      const end = performance.now()
      this.logger.log(
        `Successfully fetched getDaily | count=${allInsights.length} | duration=${(end - start).toFixed(2)}ms`,
      )

      return result
    } catch (error) {
      this.logger.error('Error fetching insights for getDaily:', error)
      throw new Error('Failed to fetch getDaily insights')
    }
  }

  async getSimpleDailyData(
    adAccountId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<IAdsInsights[]> {
    try {
      const adAccount = new adsSdk.AdAccount(adAccountId)

      const params = MetaParamsHelper.getParams(
        startDate,
        endDate,
        this.defaultRequestLimit,
        'campaign',
        { time_increment: 1 },
      )

      this.logger.debug('Fetching insights with params:', params)

      const cursor = await adAccount.getInsights(
        MetaFieldsHelper.getDailyFields(),
        params,
      )

      const allInsights: IAdsInsights[] = []
      for await (const insight of cursor) {
        allInsights.push(insight as IAdsInsights)
      }

      return allInsights
    } catch (error) {
      this.logger.error('Error fetching insights on getSimpleDailyData:', error)
    }
  }

  async getDailyData(
    adAccountId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<IngestionMetaDailyData[]> {
    this.logger.log(
      `Starting getDaily | adAccountId=${adAccountId}, start=${startDate.toISOString()}, end=${endDate.toISOString()}`,
    )
    const start = performance.now()
    try {
      const params = MetaParamsHelper.getParams(
        startDate,
        endDate,
        this.defaultRequestLimit,
        'campaign',
        { time_increment: 1 },
      )

      const adAccount = new adsSdk.AdAccount(adAccountId)

      this.logger.debug('Fetching insights with params:', params)
      const cursor = await adAccount.getInsights(
        MetaFieldsHelper.getDailyFields(),
        params,
      )

      const allInsights: IAdsInsights[] = []
      for await (const insight of cursor) {
        allInsights.push(insight as IAdsInsights)
      }

      const results = allInsights.map((insight) =>
        MetaDailyDataIngestionBuilder.build(insight),
      ).sort((a, b) => a.date.getTime() - b.date.getTime())

      const end = performance.now()
      this.logger.log(
        `Successfully fetched getDaily | count=${allInsights.length} | duration=${(end - start).toFixed(2)}ms`,
      )

      return results
    } catch (error) {
      this.logger.error('Error fetching insights for getDaily:', error)
      throw new Error('Failed to fetch getDaily insights')
    }
  }
}
