import NumberHelper from 'src/helpers/number.helper'

export class UnifiedMetrics {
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
  viewableImpressions: number
  measurableImpressions: number
  budget: number
  ctr: number
  cpc: number
  cpm: number
  cpa: number
  cpv: number
  cpe: number
  cpThruplay: number
  cpma: number
  cpale: number
  frequency: number
  costPerLinkClick: number
  costPerRegistration: number
  engagementRate: number
  postEngagementRate: number
  viewRate: number
  thruplayRate: number
  view6sRate: number
  trueViewRate: number
  conversionRate: number
  vcr: number
  viewability: number
  completedViews: number

  constructor(partial: Partial<UnifiedMetrics> = {}) {
    this.clicks = partial.clicks ?? 0
    this.impressions = partial.impressions ?? 0
    this.spent = partial.spent ?? 0
    this.conversions = partial.conversions ?? 0
    this.linkClicks = partial.linkClicks ?? 0
    this.registrations = partial.registrations ?? 0
    this.reach = partial.reach ?? 0
    this.engagement = partial.engagement ?? 0
    this.postEngagement = partial.postEngagement ?? 0
    this.views = partial.views ?? 0
    this.thruplays = partial.thruplays ?? 0
    this.views6s = partial.views6s ?? 0
    this.listens100 = partial.listens100 ?? 0
    this.trueViewViews = partial.trueViewViews ?? 0
    this.lifts = partial.lifts ?? 0
    this.plays = partial.plays ?? 0
    this.viewableImpressions = partial.viewableImpressions ?? 0
    this.measurableImpressions = partial.measurableImpressions ?? 0
    this.budget = partial.budget ?? 0
    this.ctr = partial.ctr ?? 0
    this.cpc = partial.cpc ?? 0
    this.cpm = partial.cpm ?? 0
    this.cpa = partial.cpa ?? 0
    this.cpv = partial.cpv ?? 0
    this.cpe = partial.cpe ?? 0
    this.cpThruplay = partial.cpThruplay ?? 0
    this.cpma = partial.cpma ?? 0
    this.cpale = partial.cpale ?? 0
    this.frequency = partial.frequency ?? 0
    this.costPerLinkClick = partial.costPerLinkClick ?? 0
    this.costPerRegistration = partial.costPerRegistration ?? 0
    this.engagementRate = partial.engagementRate ?? 0
    this.postEngagementRate = partial.postEngagementRate ?? 0
    this.viewRate = partial.viewRate ?? 0
    this.thruplayRate = partial.thruplayRate ?? 0
    this.view6sRate = partial.view6sRate ?? 0
    this.trueViewRate = partial.trueViewRate ?? 0
    this.conversionRate = partial.conversionRate ?? 0
    this.vcr = partial.vcr ?? 0
    this.viewability = partial.viewability ?? 0
    this.completedViews = partial.completedViews ?? 0
  }

  static zero(): UnifiedMetrics {
    return new UnifiedMetrics()
  }

  public calculate(): this {

    this.ctr = NumberHelper.safeDivide(this.clicks, this.impressions) * 100
    this.cpm = NumberHelper.safeDivide(this.spent, this.impressions) * 1000

    this.viewRate = NumberHelper.safeDivide(this.views, this.impressions) * 100

    this.thruplayRate =
      NumberHelper.safeDivide(this.thruplays, this.impressions) * 100

    this.view6sRate =
      NumberHelper.safeDivide(this.views6s, this.impressions) * 100

    this.trueViewRate =
      NumberHelper.safeDivide(this.trueViewViews, this.impressions) * 100

    this.frequency = NumberHelper.safeDivide(this.impressions, this.reach)

    this.cpc = NumberHelper.safeDivide(this.spent, this.clicks)

    this.engagementRate =
      NumberHelper.safeDivide(this.engagement, this.clicks) * 100

    this.postEngagementRate =
      NumberHelper.safeDivide(this.postEngagement, this.clicks) * 100

    this.costPerLinkClick = NumberHelper.safeDivide(this.spent, this.linkClicks)

    this.costPerRegistration = NumberHelper.safeDivide(
      this.spent,
      this.registrations,
    )

    this.cpa = NumberHelper.safeDivide(this.spent, this.conversions)

    this.conversionRate =
      NumberHelper.safeDivide(this.conversions, this.clicks) * 100

    this.cpv = NumberHelper.safeDivide(this.spent, this.views)

    this.cpThruplay = NumberHelper.safeDivide(this.spent, this.thruplays)

    this.cpma = NumberHelper.safeDivide(this.spent * 1000, this.reach)

    this.vcr = NumberHelper.safeDivide(this.completedViews, this.views) * 100
    this.viewability =
      NumberHelper.safeDivide(this.viewableImpressions, this.impressions) * 100
    this.cpe = NumberHelper.safeDivide(this.spent, this.engagement)

    this.cpale =
      this.lifts === 0 ? 0 : NumberHelper.safeDivide(this.spent, this.lifts)

    return this
  }
}
