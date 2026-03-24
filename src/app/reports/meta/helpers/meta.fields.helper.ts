import * as adsSdk from 'facebook-nodejs-business-sdk';
const AdsInsights = adsSdk.AdsInsights;
const User = adsSdk.User;
const Campaign = adsSdk.Campaign;

export default class MetaFieldsHelper {
  static getMetricsFields(): string[] {
    return [
      AdsInsights.Fields.impressions,
      AdsInsights.Fields.cpm,
      AdsInsights.Fields.unique_link_clicks_ctr,
      AdsInsights.Fields.reach,
      AdsInsights.Fields.spend,
      AdsInsights.Fields.inline_link_clicks,
      AdsInsights.Fields.actions,
      AdsInsights.Fields.inline_post_engagement,
      AdsInsights.Fields.video_thruplay_watched_actions,
      AdsInsights.Fields.video_p25_watched_actions,
      AdsInsights.Fields.video_p50_watched_actions,
      AdsInsights.Fields.video_p75_watched_actions,
      AdsInsights.Fields.video_p100_watched_actions,
      AdsInsights.Fields.estimated_ad_recallers,
      AdsInsights.Fields.cost_per_estimated_ad_recallers,
    ];
  }

  static getAdSetFields(): string[] {
    return [
      AdsInsights.Fields.adset_id,
      AdsInsights.Fields.adset_name,
      AdsInsights.Fields.spend,
      AdsInsights.Fields.inline_link_clicks,
      AdsInsights.Fields.impressions,
      AdsInsights.Fields.cpm,
      AdsInsights.Fields.actions,
      AdsInsights.Fields.reach,
      AdsInsights.Fields.inline_post_engagement,
      AdsInsights.Fields.video_thruplay_watched_actions,
      AdsInsights.Fields.estimated_ad_recallers,
      AdsInsights.Fields.cost_per_estimated_ad_recallers,
    ];
  }

  static getAdGroupFields(): string[] {
    return [
      AdsInsights.Fields.ad_id,
      AdsInsights.Fields.ad_name,
      AdsInsights.Fields.spend,
      AdsInsights.Fields.inline_link_clicks,
      AdsInsights.Fields.impressions,
      AdsInsights.Fields.cpm,
      AdsInsights.Fields.actions,
      AdsInsights.Fields.reach,
      AdsInsights.Fields.video_thruplay_watched_actions,
      AdsInsights.Fields.estimated_ad_recallers,
      AdsInsights.Fields.cost_per_estimated_ad_recallers,
      AdsInsights.Fields.video_p25_watched_actions,
      AdsInsights.Fields.video_p50_watched_actions,
      AdsInsights.Fields.video_p75_watched_actions,
      AdsInsights.Fields.video_p100_watched_actions,
    ];
  }

  static getPlatformFields(): string[] {
    return [
      AdsInsights.Fields.campaign_id,
      AdsInsights.Fields.adset_name,
      AdsInsights.Fields.spend,
      AdsInsights.Fields.inline_link_clicks,
      AdsInsights.Fields.impressions,
      AdsInsights.Fields.cpm,
      AdsInsights.Fields.actions,
      AdsInsights.Fields.reach,
      AdsInsights.Fields.video_thruplay_watched_actions,
      AdsInsights.Fields.estimated_ad_recallers,
      AdsInsights.Fields.cost_per_estimated_ad_recallers,
    ];
  }

    static getRegionFields(): string[] {
    return [
      AdsInsights.Fields.campaign_id,
      AdsInsights.Fields.adset_name,
      AdsInsights.Fields.spend,
      AdsInsights.Fields.inline_link_clicks,
      AdsInsights.Fields.impressions,
      AdsInsights.Fields.cpm,
      AdsInsights.Fields.actions,
      AdsInsights.Fields.reach,
      AdsInsights.Fields.video_thruplay_watched_actions,
      AdsInsights.Fields.estimated_ad_recallers,
      AdsInsights.Fields.cost_per_estimated_ad_recallers,
    ];
  }

  static getDemographicFields(): string[] {
    return [
      AdsInsights.Fields.campaign_id,
      AdsInsights.Fields.impressions,
      AdsInsights.Fields.reach,
    ];
  }

  static getAdvertiserFields(): string[] {
    return [User.Fields.id, User.Fields.name];
  }

  static getAdvertiserCampaignsFields(): string[] {
    return [Campaign.Fields.id, Campaign.Fields.name];
  }

  static getDailyFields(): string[] {
    return [
      AdsInsights.Fields.spend,
      AdsInsights.Fields.actions,
      AdsInsights.Fields.impressions,
      AdsInsights.Fields.reach,
      AdsInsights.Fields.inline_link_clicks,
      AdsInsights.Fields.clicks,
      AdsInsights.Fields.video_thruplay_watched_actions,
      AdsInsights.Fields.estimated_ad_recallers,
      AdsInsights.Fields.cost_per_estimated_ad_recallers,
      AdsInsights.Fields.date_start,
    ];
  }
}
