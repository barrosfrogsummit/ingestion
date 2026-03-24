import Advertiser from 'src/app/domain/interfaces/dtos/advertiser'
import AdvertiserCampaign from 'src/app/domain/interfaces/dtos/advertiser.campaign'
import IDv360Service from '../domain/interfaces/dv360.service.interface'
import { ISsmService } from 'src/app/domain/interfaces/external/ssm.service.interface'
import { SsmServiceToken } from 'src/app/app.tokens'
import { Inject, Logger, OnModuleInit } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { OAuth2Client } from 'google-auth-library'
import { displayvideo_v4, auth } from '@googleapis/displayvideo'
import { doubleclickbidmanager_v2 } from '@googleapis/doubleclickbidmanager'
import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager'
import TimeHelper from 'src/helpers/time.helper'
import { PartnerResponse } from '../domain/interfaces/partner.response.interface'
import {
  resolveSsmParameterPath,
  SsmParameter,
} from 'src/app/config/ssm/ssm.parameter.enum'
import axios from 'axios'

const ADVERTISERS_CACHE_KEY = 'DV360_ADVERTISERS'
const BID_MANAGER_SCOPE = 'https://www.googleapis.com/auth/doubleclickbidmanager'
const BID_MANAGER_POLL_INTERVAL_MS = 5_000
const BID_MANAGER_MAX_POLL_ATTEMPTS = 20

export interface DailyDataRow {
  date: string
}

export default class Dv360Service implements IDv360Service, OnModuleInit {
  private readonly logger = new Logger(Dv360Service.name)

  private displayVideo: displayvideo_v4.Displayvideo = null
  private bidManager: doubleclickbidmanager_v2.Doubleclickbidmanager = null
  private partners: PartnerResponse[] = []

  constructor(
    private configService: ConfigService,
    @Inject(SsmServiceToken)
    private readonly ssmService: ISsmService,
    @Inject(CACHE_MANAGER)
    private readonly cacheManagerService: Cache,
  ) {}

  async onModuleInit() {
    this.logger.log('Initializing Display Video service...')

    try {
      const [partnersRaw, authFileRaw, scopeRaw, subjectEmailRaw] =
        await Promise.all([
          this.ssmService.getParameter(
            resolveSsmParameterPath(SsmParameter.PARTNER_IDS),
          ),
          this.ssmService.getParameter(
            resolveSsmParameterPath(SsmParameter.AWS_GOOGLE_CLIENT_SECRETS),
          ),
          this.ssmService.getParameter(
            resolveSsmParameterPath(SsmParameter.DISPLAY_VIDEO_SCOPE),
          ),
          this.ssmService.getParameter(
            resolveSsmParameterPath(SsmParameter.CLIENT_SUBJECT_EMAIL),
          ),
        ])

      this.partners = JSON.parse(partnersRaw) as PartnerResponse[]

      const credentials = JSON.parse(authFileRaw)
      const subject = JSON.parse(subjectEmailRaw)[0].email

      const gAuth = new auth.GoogleAuth({
        credentials,
        scopes: [scopeRaw],
        clientOptions: { subject },
      })

      const authClient = (await gAuth.getClient()) as OAuth2Client
      this.displayVideo = new displayvideo_v4.Displayvideo({ auth: authClient })

      const bidManagerGAuth = new auth.GoogleAuth({
        credentials,
        scopes: [BID_MANAGER_SCOPE],
        clientOptions: { subject },
      })

      const bidManagerAuthClient = (await bidManagerGAuth.getClient()) as OAuth2Client
      this.bidManager = new doubleclickbidmanager_v2.Doubleclickbidmanager({
        auth: bidManagerAuthClient,
      })

      this.logger.log('Display Video service successfully initialized.')
    } catch (error) {
      this.logger.error('Error initializing Display Video service:', error)
      throw error
    }
  }

  async getAllAdvertisers(): Promise<Advertiser[]> {
    this.logger.log('Starting getAllAdvertisers')

    const cached = (await this.cacheManagerService.get(
      ADVERTISERS_CACHE_KEY,
    )) as string

    if (cached) {
      const advertisers = JSON.parse(cached) as Advertiser[]
      this.logger.log(`Returning ${advertisers.length} advertisers from cache`)
      return advertisers
    }


    const allAdvertisers = (
      await Promise.all(
        this.partners.map((partner) =>
          this.fetchAdvertisersForPartner(partner),
        ),
      )
    ).flat()

    this.logger.log(`Fetched ${allAdvertisers.length} advertisers in total`)

    await this.cacheManagerService.set(
      ADVERTISERS_CACHE_KEY,
      JSON.stringify(allAdvertisers),
      TimeHelper.hoursToMilliseconds(12),
    )

    return allAdvertisers
  }

  private async fetchAdvertisersForPartner(
    partner: PartnerResponse,
  ): Promise<Advertiser[]> {
    this.logger.log(`Fetching advertisers for partnerId: ${partner.id}`)
    const advertisers: Advertiser[] = []
    let nextPageToken: string | null = null

    do {
      const response = await this.displayVideo.advertisers.list({
        partnerId: partner.id,
        orderBy: 'displayName',
        pageToken: nextPageToken,
      })

      const advertiserList = response.data.advertisers || []
      nextPageToken = response.data.nextPageToken

      advertisers.push(
        ...advertiserList.map(
          (adv) =>
            new Advertiser({
              id: adv.advertiserId.toString(),
              name: `[${partner.abbreviation}] - ${adv.displayName.trim()}`,
            }),
        ),
      )
    } while (nextPageToken)

    this.logger.log(
      `Fetched ${advertisers.length} advertisers for partnerId: ${partner.id}`,
    )
    return advertisers
  }

  async getAllAdvertiserCampaignsById(
    advertiserId: string,
  ): Promise<AdvertiserCampaign[]> {
    try {
  
      const response =
        await this.displayVideo.advertisers.insertionOrders.list({
          advertiserId,
        })

      return (response.data?.insertionOrders || []).map(
        (io) =>
          new AdvertiserCampaign({
            id: io.insertionOrderId,
            name: io.displayName.trim(),
          }),
      )
    } catch (error) {
      this.logger.error(
        `Failed to fetch advertiser campaigns for ID ${advertiserId}:`,
        error,
      )
      throw error
    }
  }

  async getSimpleDailyData(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<DailyDataRow[]> {
    this.logger.log(
      `Fetching daily data for insertion order ${insertionOrderId} from ${startDate.toISOString()} to ${endDate.toISOString()}`,
    )


    try {
      const queryId = await this.createBidManagerQuery(insertionOrderId, startDate, endDate)
      const reportId = await this.runBidManagerQuery(queryId)
      const downloadUrl = await this.waitForBidManagerReport(queryId, reportId)
      return this.downloadAndParseReport(downloadUrl)
    } catch (error) {
      this.logger.error(
        `Failed to fetch daily data for insertion order ${insertionOrderId}:`,
        error,
      )
      throw error
    }
  }

  private async createBidManagerQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<string> {
    const toDateParts = (d: Date) => ({
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      day: d.getDate(),
    })

    const response = await this.bidManager.queries.create({
      requestBody: {
        metadata: {
          title: `Publya Daily Report — IO ${insertionOrderId}`,
          dataRange: {
            range: 'CUSTOM_DATES',
            customStartDate: toDateParts(startDate),
            customEndDate: toDateParts(endDate),
          },
          format: 'CSV',
        },
        params: {
          type: 'STANDARD',
          groupBys: ['FILTER_DATE', 'FILTER_INSERTION_ORDER', 'FILTER_ADVERTISER_CURRENCY'],
          filters: [{ type: 'FILTER_INSERTION_ORDER', value: insertionOrderId }],
          metrics: ['METRIC_IMPRESSIONS', 'METRIC_CLICKS', 'METRIC_REVENUE_ADVERTISER'],
        },
      },
    })

    const queryId = response.data.queryId
    this.logger.log(`Bid Manager query created: ${queryId}`)
    return queryId
  }

  private async runBidManagerQuery(queryId: string): Promise<string> {
    const response = await this.bidManager.queries.run({
      queryId,
      requestBody: {},
    })

    const reportId = response.data.key?.reportId
    this.logger.log(`Bid Manager report triggered: queryId=${queryId} reportId=${reportId}`)
    return reportId
  }

  private async waitForBidManagerReport(
    queryId: string,
    reportId: string,
  ): Promise<string> {
    for (let attempt = 1; attempt <= BID_MANAGER_MAX_POLL_ATTEMPTS; attempt++) {
      this.logger.log(
        `Polling report status (attempt ${attempt}/${BID_MANAGER_MAX_POLL_ATTEMPTS})...`,
      )

      const response = await this.bidManager.queries.reports.get({ queryId, reportId })
      const state = response.data.metadata?.status?.state

      if (state === 'DONE') {
        const downloadUrl = response.data.metadata?.googleCloudStoragePath
        this.logger.log(`Bid Manager report ready: ${downloadUrl}`)
        return downloadUrl
      }

      if (state === 'FAILED') {
        throw new Error(
          `Bid Manager report failed (queryId=${queryId}, reportId=${reportId})`,
        )
      }

      await new Promise((resolve) => setTimeout(resolve, BID_MANAGER_POLL_INTERVAL_MS))
    }

    throw new Error(
      `Bid Manager report timed out after ${BID_MANAGER_MAX_POLL_ATTEMPTS} attempts`,
    )
  }

  private async downloadAndParseReport(downloadUrl: string): Promise<DailyDataRow[]> {
    const response = await axios.get<string>(downloadUrl, { responseType: 'text' })
    const lines = response.data.split('\n')

    const headerIndex = lines.findIndex((line) => /^"?Date"?/i.test(line))
    if (headerIndex === -1) {
      this.logger.warn('Could not find header row in Bid Manager CSV')
      return []
    }

    const headers = lines[headerIndex]
      .split(',')
      .map((h) => h.trim().replace(/"/g, ''))

    const dataLines: string[] = []
    for (let i = headerIndex + 1; i < lines.length; i++) {
      const currentLine = lines[i].trim()
      if (!currentLine) break

      const firstColumn = currentLine.split(',')[0]?.replace(/"/g, '').trim()
      if (!firstColumn) break

      dataLines.push(lines[i])
    }

    return dataLines
      .map((line) => {
        const values = line.split(',').map((v) => v.trim().replace(/"/g, ''))
        const row = headers.reduce(
          (acc, header, i) => {
            acc[header] = values[i] ?? ''
            return acc
          },
          {} as Record<string, string>,
        )

        return { date: row['Date'] } as DailyDataRow
      })
      .filter((row) => Boolean(row.date))
  }
}
