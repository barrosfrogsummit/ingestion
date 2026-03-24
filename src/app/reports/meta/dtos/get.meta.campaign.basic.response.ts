import { MetaActionTypeEnum } from '../domain/enums/meta.action.type'
import MetaHelper from '../helpers/meta.helper'

export default class MetaCampaignMetrics {
  impressions: number
  cpm: number
  clicks: number
  ctr: number
  cpa: number
  cpc: number
  cpv: number
  reach: number
  spend: number
  conversions: number
  cpma: number
  frequency: number
  postReactions: number
  postShares: number
  comments: number
  shares: number
  engagements: number
  linkClicks: number
  photoViews: number
  videoViews: number
  saves: number
  cpe: number
  thruplayVideoViews: number
  videoViewsP25: number
  videoViewsP50: number
  videoViewsP75: number
  videoViewsP100: number
  registrations: number
  lifts: number
  cpale: number

  constructor(data: any, conversionEventId: string) {
    /** helpers de segurança */
    const toNumber = (value: any): number => {
      const n = Number(value)
      return isNaN(n) || !isFinite(n) ? 0 : n
    }

    const safeDivide = (a: number, b: number): number => {
      if (!b) return 0
      const result = a / b
      return isNaN(result) || !isFinite(result) ? 0 : result
    }

    /** ações */
    this.conversions = toNumber(
      MetaHelper.getDataFromActions(data.actions, conversionEventId),
    )

    this.engagements = toNumber(
      MetaHelper.getDataFromActions(
        data.actions,
        MetaActionTypeEnum.POST_ENGAGEMENT,
      ),
    )

    this.postReactions = toNumber(
      MetaHelper.getDataFromActions(
        data.actions,
        MetaActionTypeEnum.POST_REACTION,
      ),
    )

    this.saves = toNumber(
      MetaHelper.getDataFromActions(data.actions, MetaActionTypeEnum.POST_SAVE),
    )

    this.postShares = toNumber(
      MetaHelper.getDataFromActions(
        data.actions,
        MetaActionTypeEnum.POST_SHARES,
      ),
    )

    this.comments = toNumber(
      MetaHelper.getDataFromActions(data.actions, MetaActionTypeEnum.COMMENT),
    )

    this.videoViews = toNumber(
      MetaHelper.getDataFromActions(
        data.actions,
        MetaActionTypeEnum.VIDEO_VIEW,
      ),
    )

    this.linkClicks = toNumber(
      MetaHelper.getDataFromActions(
        data.actions,
        MetaActionTypeEnum.LINK_CLICK,
      ),
    )

    this.photoViews = toNumber(
      MetaHelper.getDataFromActions(
        data.actions,
        MetaActionTypeEnum.PHOTO_VIEW,
      ),
    )

    this.thruplayVideoViews = toNumber(
      MetaHelper.getDataFromActions(
        data.video_thruplay_watched_actions,
        MetaActionTypeEnum.VIDEO_VIEW,
      ),
    )

    this.videoViewsP25 = toNumber(
      MetaHelper.getDataFromActions(
        data.video_p25_watched_actions,
        MetaActionTypeEnum.VIDEO_VIEW,
      ),
    )

    this.videoViewsP50 = toNumber(
      MetaHelper.getDataFromActions(
        data.video_p50_watched_actions,
        MetaActionTypeEnum.VIDEO_VIEW,
      ),
    )

    this.videoViewsP75 = toNumber(
      MetaHelper.getDataFromActions(
        data.video_p75_watched_actions,
        MetaActionTypeEnum.VIDEO_VIEW,
      ),
    )

    this.videoViewsP100 = toNumber(
      MetaHelper.getDataFromActions(
        data.video_p100_watched_actions,
        MetaActionTypeEnum.VIDEO_VIEW,
      ),
    )

    this.registrations = toNumber(
      MetaHelper.getDataFromActions(data.actions, MetaActionTypeEnum.LEAD),
    )

    /** métricas básicas */
    this.impressions = toNumber(data.impressions)
    this.cpm = toNumber(data.cpm)
    this.clicks = toNumber(data.inline_link_clicks)
    this.reach = toNumber(data.reach)
    this.spend = toNumber(data.spend)
    this.lifts = toNumber(data.estimated_ad_recallers)
    this.cpale = toNumber(data.cost_per_estimated_ad_recallers)

    /** métricas derivadas (todas seguras) */
    this.ctr = safeDivide(this.clicks, this.impressions) * 100
    this.cpv = safeDivide(this.spend, this.thruplayVideoViews)
    this.cpa = safeDivide(this.spend, this.conversions)
    this.cpe = safeDivide(this.spend, this.engagements)
    this.cpc = safeDivide(this.spend, this.clicks)
    this.cpma = this.reach ? safeDivide(this.spend, this.reach) * 1000 : 0
    this.frequency = safeDivide(this.impressions, this.reach)

    /** campo não usado diretamente mas mantido por compat */
    this.shares = this.postShares
  }
}
