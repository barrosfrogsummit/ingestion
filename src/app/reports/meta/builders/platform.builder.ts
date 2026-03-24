import BaseBuilder from './meta.base.builder'
import { IAdsInsights } from '../dtos/ads.insights.response'
import MetaPlatformResponse from '../dtos/meta.platform-metrics.response'

export default class PlatformBuilder extends BaseBuilder {
  public static build(
    data: IAdsInsights,
    conversionEventId: string,
  ): MetaPlatformResponse {
    const commonMetrics = this.buildCommonMetrics(data, conversionEventId)
    return new MetaPlatformResponse({
      id: data.campaign_id,
      name: data.publisher_platform,
      ...commonMetrics,
    })
  }
}
