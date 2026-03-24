import NumberHelper from 'src/helpers/number.helper'
import { IAdsInsights } from '../dtos/ads.insights.response'
import {
  MetaDemographic,
  MetaDemographicData,
} from '../dtos/meta.demographic.response'

export default class MetaDemographicBuilder {
  static build(insights: IAdsInsights[]): MetaDemographic[] {
    const demographicMap: Map<string, MetaDemographicData[]> = new Map()

    const parseData = (d: IAdsInsights): MetaDemographicData => ({
      gender: d.gender,
      impressions: NumberHelper.parseOrDefault(d.impressions),
      reach: NumberHelper.parseOrDefault(d.reach),
    })

    for (const insight of insights) {
      if (!demographicMap.has(insight.age)) {
        demographicMap.set(insight.age, [parseData(insight)])
      } else {
        demographicMap.get(insight.age).push(parseData(insight))
      }
    }

    return Array.from(demographicMap.entries()).map(([age, data]) => ({
      age,
      data,
    }))
  }
}
