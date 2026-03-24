export default class AdvertiserCampaign {
  id: string;
  name: string;

  constructor(data: Partial<AdvertiserCampaign>) {
    Object.assign(this, data);
  }
}
