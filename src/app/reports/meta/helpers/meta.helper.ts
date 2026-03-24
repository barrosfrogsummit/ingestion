import Cursor from 'facebook-nodejs-business-sdk/src/cursor'
import NumberHelper from 'src/helpers/number.helper'
import {
  IAdsInsights,
  IMetaConversionAction,
} from '../dtos/ads.insights.response'

export default class MetaHelper {
  static getDataFromActions(
    actions: IMetaConversionAction[],
    conversionEventId: string,
  ): number {
    const isCustomConversionEvent =
      NumberHelper.isNumericString(conversionEventId)

    let actionType = conversionEventId

    if (isCustomConversionEvent) {
      actionType = `offsite_conversion.custom.${conversionEventId}`
    }

    const conversionsAction = actions?.find(
      (action) => action.action_type === actionType,
    )

    return conversionsAction
      ? NumberHelper.parseOrDefault(conversionsAction.value)
      : 0
  }

  static buildInsights(
    cursor: Cursor,
    conversionEventId: string,
    builder: { build: (data: IAdsInsights, conversionEventId: string) => any },
  ): any[] {
    return cursor.map((data: IAdsInsights) =>
      builder.build(data, conversionEventId),
    )
  }
}
