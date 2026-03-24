import DateHelper from 'src/helpers/date.helper'

export default class GoogleAdsQueryHelper {
  static buildBasicQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
  ): string {
    const initialDate = DateHelper.getOnlyDateInIsoString(startDate)
    const finalDate = DateHelper.getOnlyDateInIsoString(endDate)

    return `
          SELECT
          campaign.id,
          metrics.clicks,
          metrics.impressions,
          metrics.ctr,
          metrics.average_cpc,
          metrics.cost_micros,
          metrics.conversions,
          metrics.top_impression_percentage,
          metrics.average_cpm,
          metrics.biddable_app_install_conversions,
          metrics.video_views,
          metrics.video_quartile_p25_rate,
          metrics.video_quartile_p50_rate,
          metrics.video_quartile_p75_rate,
          metrics.video_quartile_p100_rate
        FROM
          campaign
        WHERE
          campaign.id = ${insertionOrderId}
          AND campaign.status != 'REMOVED'
          AND segments.date BETWEEN '${initialDate}' AND '${finalDate}'
        LIMIT 1
        `
  }

  static buildDailyQuery(
    insertionOrderId: string,
    startDate: Date,
    endDate: Date,
  ): string {
    const initialDate = DateHelper.getOnlyDateInIsoString(startDate)
    const finalDate = DateHelper.getOnlyDateInIsoString(endDate)

    return `
        SELECT
          segments.date,
          metrics.clicks,
          metrics.cost_micros,
          metrics.average_cpc,
          metrics.conversions,
          metrics.average_cpm,
          metrics.video_views
        FROM
          campaign
        WHERE
          campaign.id = ${insertionOrderId}
          AND campaign.status != 'REMOVED'
          AND segments.date BETWEEN '${initialDate}' AND '${finalDate}'
        ORDER BY
          segments.date ASC
      `
  }

  static buildGroupedByAdGroupQuery(
    campaignId: string,
    startDate: Date,
    endDate: Date,
  ): string {
    const initialDate = DateHelper.getOnlyDateInIsoString(startDate)
    const finalDate = DateHelper.getOnlyDateInIsoString(endDate)

    return `
      SELECT
        ad_group.id,
        ad_group.name,
        metrics.cost_micros,
        metrics.impressions,
        metrics.clicks,
        metrics.ctr,
        metrics.average_cpc,
        metrics.average_cpm,
        metrics.top_impression_percentage,
        metrics.conversions,
        metrics.video_views
      FROM
        ad_group
      WHERE
        campaign.id = ${campaignId}
        AND campaign.status != 'REMOVED'
        AND segments.date BETWEEN '${initialDate}' AND '${finalDate}'
      ORDER BY metrics.cost_micros DESC
    `
  }

  static buildGroupedByKeywordsGroupQuery(
    campaignId: string,
    startDate: Date,
    endDate: Date,
  ): string {
    const initialDate = DateHelper.getOnlyDateInIsoString(startDate)
    const finalDate = DateHelper.getOnlyDateInIsoString(endDate)

    return `
      SELECT
        ad_group_criterion.keyword.text,
        ad_group_criterion.keyword.match_type,
        metrics.cost_micros,
        metrics.impressions,
        metrics.clicks,
        metrics.ctr,
        metrics.average_cpc,
        metrics.average_cpm,
        metrics.top_impression_percentage,
        metrics.conversions
      FROM
        keyword_view
      WHERE
        campaign.id = ${campaignId}
        AND campaign.status != 'REMOVED'
        AND segments.date BETWEEN '${initialDate}' AND '${finalDate}'
      ORDER BY metrics.cost_micros DESC
    `
  }

  static buildGroupedByStatesGroupQuery(
    campaignId: string,
    startDate: Date,
    endDate: Date,
  ): string {
    const initialDate = DateHelper.getOnlyDateInIsoString(startDate)
    const finalDate = DateHelper.getOnlyDateInIsoString(endDate)

    return `
      SELECT
        campaign.id,
        campaign.status,
        segments.geo_target_region,
        metrics.impressions,
        metrics.clicks,
        metrics.ctr,
        metrics.average_cpc,
        metrics.average_cpm,
        metrics.cost_micros,
        metrics.conversions,
        metrics.top_impression_percentage,
        metrics.video_views
      FROM
        geographic_view
      WHERE
        campaign.id = ${campaignId}
        AND campaign.status != 'REMOVED'
        AND segments.date BETWEEN '${initialDate}' AND '${finalDate}'
      ORDER BY metrics.cost_micros DESC
    `
  }

  static buildGroupedByCitiesGroupQuery(
    campaignId: string,
    startDate: Date,
    endDate: Date,
  ): string {
    const initialDate = DateHelper.getOnlyDateInIsoString(startDate)
    const finalDate = DateHelper.getOnlyDateInIsoString(endDate)

    return `
      SELECT
        segments.geo_target_city,
        campaign.id,
        campaign.status,
        metrics.impressions,
        metrics.clicks,
        metrics.ctr,
        metrics.average_cpc,
        metrics.average_cpm,
        metrics.cost_micros,
        metrics.conversions,
        metrics.top_impression_percentage,
        metrics.video_views
      FROM
        geographic_view
      WHERE
        campaign.id = ${campaignId}
        AND campaign.status != 'REMOVED'
        AND segments.date BETWEEN '${initialDate}' AND '${finalDate}'
      ORDER BY metrics.cost_micros DESC
    `
  }

  static buildGroupedByDeviceGroupQuery(
    campaignId: string,
    startDate: Date,
    endDate: Date,
  ): string {
    const initialDate = DateHelper.getOnlyDateInIsoString(startDate)
    const finalDate = DateHelper.getOnlyDateInIsoString(endDate)

    return `
      SELECT
        campaign.id,
        campaign.status,
        segments.device,
        metrics.impressions,
        metrics.clicks,
        metrics.ctr,
        metrics.average_cpc,
        metrics.average_cpm,
        metrics.cost_micros,
        metrics.conversions,
        metrics.top_impression_percentage,
        metrics.video_views
      FROM
        campaign
      WHERE
        campaign.id = ${campaignId}
        AND campaign.status != 'REMOVED'
        AND segments.date BETWEEN '${initialDate}' AND '${finalDate}'
      ORDER BY metrics.cost_micros DESC
    `
  }

  static buildGroupedByGenderGroupQuery(
    campaignId: string,
    startDate: Date,
    endDate: Date,
  ): string {
    const initialDate = DateHelper.getOnlyDateInIsoString(startDate)
    const finalDate = DateHelper.getOnlyDateInIsoString(endDate)

    return `
      SELECT
        campaign.id,
        campaign.status,
        metrics.impressions,
        metrics.clicks,
        metrics.cost_micros,
        metrics.conversions,
        gender_view.resource_name
      FROM
        gender_view
      WHERE
        campaign.id = ${campaignId}
        AND campaign.status != 'REMOVED'
        AND segments.date BETWEEN '${initialDate}' AND '${finalDate}'
    `
  }

  static buildGroupedByAgeGroupQuery(
    campaignId: string,
    startDate: Date,
    endDate: Date,
  ): string {
    const initialDate = DateHelper.getOnlyDateInIsoString(startDate)
    const finalDate = DateHelper.getOnlyDateInIsoString(endDate)

    return `
      SELECT
        campaign.id,
        campaign.status,
        metrics.impressions,
        metrics.clicks,
        metrics.cost_micros,
        metrics.conversions,
        age_range_view.resource_name
      FROM
        age_range_view
      WHERE
        campaign.id = ${campaignId}
        AND campaign.status != 'REMOVED'
        AND segments.date BETWEEN '${initialDate}' AND '${finalDate}'
    `
  }

  static buildGetGeoResourcesQuery(geoResourcesNames: string[]): string {
    const formattedNames = geoResourcesNames
      .map((name) => `'${name}'`)
      .join(', ')
    return `
      SELECT
        geo_target_constant.resource_name,
        geo_target_constant.name,
        geo_target_constant.country_code,
        geo_target_constant.target_type,
        geo_target_constant.status
      FROM geo_target_constant
      WHERE geo_target_constant.resource_name IN (${formattedNames})
    `
  }

  static buildAdvertisersQuery(): string {
    return `SELECT customer_client.descriptive_name, customer_client.id 
        FROM customer_client 
        WHERE customer_client.level <= 1`
  }

  static buildAdvertiserCampaignQuery(): string {
    return `SELECT campaign.id, campaign.name, campaign.status, campaign.advertising_channel_type FROM campaign WHERE campaign.status != 'REMOVED'`
  }
}
