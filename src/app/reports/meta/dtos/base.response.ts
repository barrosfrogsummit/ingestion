import PartialClass from "src/domain/base/partial";

export default class MetaBaseResponse extends PartialClass {
  id: string;
  name: string;
  spend: number;
  cpm: number;
  clicks: number;
  impressions: number;
  conversions: number;
  cpa: number;
  cpc: number;
  cpe: number;
  ctr: number;
  cpv: number;
  cpma: number;
  reach: number;
  frequency: number;
  engagements: number;
  thruplayVideoViews: number;
  registrations: number;
  lifts: number;
  cpale: number;
}
