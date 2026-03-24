import BaseBuilder from './meta.base.builder'
import { IAdsInsights } from '../dtos/ads.insights.response'
import MetaAdResponse from '../dtos/meta.ad.response'

export default class AdBuilder extends BaseBuilder {
  public static build(
    data: IAdsInsights,
    conversionEventId: string,
  ): MetaAdResponse {
    const commonMetrics = this.buildCommonMetrics(data, conversionEventId)

    return new MetaAdResponse({
      id: data.ad_id,
      name: data.ad_name,
      ...commonMetrics,
    })
  }
}
