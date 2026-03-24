import BaseBuilder from './meta.base.builder'

import MetaAdSetResponse from '../dtos/meta.adset.response'
import { IAdsInsights } from '../dtos/ads.insights.response'

export default class AdSetBuilder extends BaseBuilder {
  public static build(
    data: IAdsInsights,
    conversionEventId: string,
  ): MetaAdSetResponse {
    const commonMetrics = this.buildCommonMetrics(data, conversionEventId)

    return new MetaAdSetResponse({
      id: data.adset_id,
      name: data.adset_name,
      ...commonMetrics,
    })
  }
}
