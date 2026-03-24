import PartialClass from 'src/domain/base/partial'
import { IAdsInsights } from '../../dtos/ads.insights.response'

export class IngestionMetaDailyData extends PartialClass {
  date: Date
  clicks: number
  impressions: number
  spent: number
  conversions: number
  linkClicks: number
  registrations: number
  reach: number
  engagement: number
  postEngagement: number
  views: number
  thruplays: number
  views6s: number
  listens100: number
  trueViewViews: number
  lifts: number
  plays: number
}

export default class MetaDailyDataIngestionBuilder {
  static build(data: IAdsInsights): IngestionMetaDailyData {
    const actions = data.actions || []
    
    const getActionValue = (actionType: string): number => {
      const action = actions.find(a => a.action_type === actionType)
      return action ? Number(action.value) : 0
    }

  const [year, month, day] = data.date_start.split('-').map(Number)

    return new IngestionMetaDailyData({
      date: new Date(year, month - 1, day),
      clicks: Number(data.inline_link_clicks ?? 0),
      impressions: Number(data.impressions ?? 0),
      spent: Number(data.spend ?? 0),
      conversions: getActionValue('offsite_conversion.fb_pixel_purchase'),
      linkClicks: Number(data.inline_link_clicks ?? 0),
      registrations: getActionValue('offsite_conversion.fb_pixel_complete_registration'),
      reach: Number(data.reach ?? 0),
      engagement: getActionValue('post_engagement'),
      postEngagement: getActionValue('post'),
      views: getActionValue('video_view'),
      thruplays: (data.video_thruplay_watched_actions?.[0]?.value ? Number(data.video_thruplay_watched_actions[0].value) : 0),
      views6s: getActionValue('video_view'),
      listens100: getActionValue('audio_100_percent_play'),
      trueViewViews: getActionValue('video_view'),
      lifts: Number(data.estimated_ad_recallers ?? 0),
      plays: getActionValue('video_play'),
    })
  }
}
