import { IAdsInsights } from '../dtos/ads.insights.response'
import MetaHelper from '../helpers/meta.helper'
import NumberHelper from 'src/helpers/number.helper'
import ReportHelper from 'src/helpers/report.helper'
import { MetaActionTypeEnum } from '../domain/enums/meta.action.type'

export default abstract class BaseBuilder {
  protected static buildCommonMetrics(
    data: IAdsInsights,
    conversionEventId: string,
  ) {
    const parse = NumberHelper.parseOrDefault

    const spend = parse(data.spend)
    const reach = parse(data.reach)
    const impressions = parse(data.impressions)
    const clicks = parse(data.inline_link_clicks)

    const conversions = MetaHelper.getDataFromActions(
      data.actions,
      conversionEventId,
    )
    const engagements = MetaHelper.getDataFromActions(
      data.actions,
      MetaActionTypeEnum.POST_ENGAGEMENT,
    )
    const registrations = MetaHelper.getDataFromActions(
      data.actions,
      MetaActionTypeEnum.LEAD,
    )
    const thruplayVideoViews = MetaHelper.getDataFromActions(
      data.video_thruplay_watched_actions,
      MetaActionTypeEnum.VIDEO_VIEW,
    )

    const views25Percent = MetaHelper.getDataFromActions(
      data.video_p25_watched_actions,
      MetaActionTypeEnum.VIDEO_VIEW,
    )
    const views50Percent = MetaHelper.getDataFromActions(
      data.video_p50_watched_actions,
      MetaActionTypeEnum.VIDEO_VIEW,
    )
    const views75Percent = MetaHelper.getDataFromActions(
      data.video_p75_watched_actions,
      MetaActionTypeEnum.VIDEO_VIEW,
    )
    const views100Percent = MetaHelper.getDataFromActions(
      data.video_p100_watched_actions,
      MetaActionTypeEnum.VIDEO_VIEW,
    ) 

    return {
      spend,
      reach,
      impressions,
      clicks,
      conversions,
      engagements,
      registrations,
      thruplayVideoViews,
      lifts: parse(data.estimated_ad_recallers),
      cpm: ReportHelper.getCpm(spend, impressions),
      frequency: ReportHelper.getFrequency(impressions, reach),
      cpa: ReportHelper.getCpa(conversions, spend),
      cpv: ReportHelper.getCpv(spend, thruplayVideoViews),
      cpma: ReportHelper.getCpma(spend, reach),
      cpc: ReportHelper.getCpc(spend, clicks),
      cpe: ReportHelper.getCpe(spend, engagements),
      ctr: ReportHelper.getCtr(clicks, impressions),
      cpale: parse(data.cost_per_estimated_ad_recallers),
      views25Percent,
      views50Percent,
      views75Percent,
      views100Percent,
    }
  }
}
