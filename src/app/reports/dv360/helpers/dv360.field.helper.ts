import { Type } from 'src/domain/entities/type.entity'
import { Dv360TypesEnum } from '../enums/dv360.types.enum'

export default class Dv360FieldHelper {
  static getVideoField(type: Type): string {
    return type.id == Dv360TypesEnum.YOUTUBE
      ? 'trueview_views'
      : 'complete_views_video'
  }
}
