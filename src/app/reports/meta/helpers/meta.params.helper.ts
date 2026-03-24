import DateHelper from 'src/helpers/date.helper'
type InsightLevel = 'ad' | 'adset' | 'campaign' 
export default class MetaParamsHelper {
  static getParams(
    startDate: Date,
    endDate: Date,
    defaultRequestLimit: number,
    level: InsightLevel,
    additionalParams?: Record<string, any>,
  ) {
    const baseParams = {
      time_range: {
        since: DateHelper.formatDate(startDate),
        until: DateHelper.formatDate(endDate),
      },
      limit: defaultRequestLimit,
      level: level,
      sort: 'spend_descending',
    }

    return {
      ...baseParams,
      ...additionalParams,
    }
  }
  static getBreakdownHeaders(
    startDate: Date,
    endDate: Date,
    defaultRequestLimit: number,
    breakdowns: string[],
  ) {
    return {
      time_range: {
        since: DateHelper.formatDate(startDate),
        until: DateHelper.formatDate(endDate),
      },
      limit: defaultRequestLimit,
      breakdowns: breakdowns,
    }
  }
}
