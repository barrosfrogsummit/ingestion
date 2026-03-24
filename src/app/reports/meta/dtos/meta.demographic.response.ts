export interface MetaDemographicData {
  gender: string;
  impressions: number;
  reach: number;
}

export interface MetaDemographic {
  age: string;
  data: MetaDemographicData[];
}
