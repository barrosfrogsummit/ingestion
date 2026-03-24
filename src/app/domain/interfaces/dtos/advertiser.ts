export default class Advertiser {
  id: string;
  name: string;

  constructor(data: Partial<Advertiser>) {
    Object.assign(this, data);
  }
}
