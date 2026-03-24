import MetaBaseResponse from './base.response'

export default class MetaStateResponse extends MetaBaseResponse {
  thumbnail_url: string
  constructor(data) {
    super(data)
    this.thumbnail_url = data.thumbnail_url
  }
}
