import { Injectable, Logger } from '@nestjs/common'
import * as adsSdk from 'facebook-nodejs-business-sdk'
import { ConversionEventTypeEnum } from '../../domain/enums/conversion.event.type.enum'
import Advertiser from 'src/app/domain/interfaces/dtos/advertiser'
import AdvertiserCampaign from 'src/app/domain/interfaces/dtos/advertiser.campaign'
import MetaFieldsHelper from '../../helpers/meta.fields.helper'
import ConversionEvent from '../../usecases/dto/conversion.event'
import IMetaGateway from '../../domain/interfaces/meta.repository.interface'

@Injectable()
export default class MetaGateway implements IMetaGateway {
  private readonly logger = new Logger(MetaGateway.name)
  private defaultRequestLimit = 9999

  async getAllAdvertisers(): Promise<Advertiser[]> {
    this.logger.log('Fetching all advertisers...')
    const user = new adsSdk.User('me')
    const accountsCursor = await user.getAdAccounts(
      MetaFieldsHelper.getAdvertiserFields(),
      { limit: this.defaultRequestLimit },
    )

    const advertisers: Advertiser[] = []
    for await (const account of accountsCursor) {
      advertisers.push({
        id: account.id.replace('act_', ''),
        name: account.name,
      })
    }

    this.logger.log(`Finished fetching ${advertisers.length} advertisers.`)
    return advertisers.sort((a, b) => a.name.localeCompare(b.name))
  }


  async getAllAdvertiserCampaignsById(
    advertiserId: string,
  ): Promise<AdvertiserCampaign[]> {
    this.logger.log(`Fetching campaigns for advertiserId: ${advertiserId}`)
    const account = new adsSdk.AdAccount(`act_${advertiserId}`)
    const campaignsCursor = await account.getCampaigns(
      MetaFieldsHelper.getAdvertiserCampaignsFields(),
      { limit: this.defaultRequestLimit },
    )

    const campaigns: AdvertiserCampaign[] = []
    for await (const campaign of campaignsCursor) {
      campaigns.push({
        id: campaign.id,
        name: campaign.name,
      })
    }

    this.logger.log(`Finished fetching ${campaigns.length} campaigns.`)
    return campaigns.sort((a, b) => a.name.localeCompare(b.name))
  }


  async getAllConversionEvents(accountId: string): Promise<ConversionEvent[]> {
    this.logger.log(`Fetching conversion events for accountId: ${accountId}`)
    const adAccount = new adsSdk.AdAccount(`act_${accountId}`)
    const conversionsCursor = await adAccount.getCustomConversions([
      'name',
      'id',
    ])

    const conversionEventsMap = new Map<string, ConversionEvent>()
    for await (const conversion of conversionsCursor) {
      if (!conversionEventsMap.has(conversion.id)) {
        conversionEventsMap.set(conversion.id, {
          id: conversion.id,
          name: conversion.name,
          type: ConversionEventTypeEnum.CUSTOM,
        })
      }
    }

    const uniqueConversions = Array.from(conversionEventsMap.values())
    this.logger.log(
      `Finished fetching ${uniqueConversions.length} conversion events.`,
    )
    return uniqueConversions.sort((a, b) => a.name.localeCompare(b.name))
  }
}
