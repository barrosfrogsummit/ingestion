export interface IMetaConversionAction {
  action_type: string
  value: string
}
export interface IAdsInsights {
  adset_id?: string
  adset_name?: string
  publisher_platform?: string
  ad_id?: string
  ad_name?: string
  spend: string
  inline_link_clicks: string
  impressions: any
  cpm: string
  actions: IMetaConversionAction[]
  reach: any
  video_thruplay_watched_actions: any[]
  estimated_ad_recallers: string
  cost_per_estimated_ad_recallers: string
  age?: string
  gender?: string
  campaign_id?: number
  date_start?: string
  region?: string
  video_p25_watched_actions?: [ { action_type: string, value: string } ]
  video_p50_watched_actions?: [ { action_type: string, value: string } ]
  video_p75_watched_actions?: [ { action_type: string, value: string } ]
  video_p100_watched_actions?: [ { action_type: string, value: string } ]
}
