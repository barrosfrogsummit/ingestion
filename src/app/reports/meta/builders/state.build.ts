import BaseBuilder from './meta.base.builder'
import { IAdsInsights } from '../dtos/ads.insights.response'
import MetaStateResponse from '../dtos/meta.state.response'

export default class StateBuilder extends BaseBuilder {
  public static build(
    data: IAdsInsights,
    conversionEventId: string,
  ): MetaStateResponse {
    const commonMetrics = this.buildCommonMetrics(data, conversionEventId)

    return new MetaStateResponse({
      id: data.campaign_id,
      name: data.region,
      ...commonMetrics,
    })
  }
}
