export interface Partner {
  country: string | null;
  partnerName: string;
  countryCode: number | null;
  ageRange: string;
  partnerIdNumber: string;
  partnerQualification: string;
  ageRangeCode: number;
  dateOfEntry: string;
  partnerIdentifier: number;
  legalRepCpf: string;
  legalRepName: string;
  partnerQualificationCode: number;
  legalRepQualification: string;
  legalRepQualificationCode: number;
}

export interface SecondaryCnae {
  code: number;
  description: string;
}

export interface TaxRegime {
  year: number;
  scpCnpj: string | null;
  taxationForm: string;
  bookkeepingCount: number;
}

export interface CompanyData {
  state: string;
  zipCode: string;
  partners: Partner[];
  cnpj: string;
  country: string | null;
  email: string | null;
  companySize: string;
  neighborhood: string;
  number: string;
  faxAreaCode: string;
  city: string;
  street: string;
  mainCnae: number;
  countryCode: string | null;
  addressAdditionalInfo: string;
  companySizeCode: number;
  companyName: string;
  tradeName: string;
  shareCapital: number;
  phone1AreaCode: string;
  phone2AreaCode: string;
  optedForMEI: boolean;
  companySizeDescription: string;
  cityCode: number;
  secondaryCnaes: SecondaryCnae[];
  legalNature: string;
  taxRegimes: TaxRegime[];
  specialSituation: string;
  optedForSimples: boolean;
  registrationStatus: number;
  meiOptionDate: string | null;
  meiExclusionDate: string | null;
  mainCnaeDescription: string;
  ibgeCityCode: number;
  activityStartDate: string;
  specialSituationDate: string | null;
  simplesOptionDate: string;
  registrationStatusDate: string;
  foreignCityName: string;
  legalNatureCode: number;
  simplesExclusionDate: string;
  registrationStatusReason: number;
  responsibleFederationEntity: string;
  headOfficeOrBranchIdentifier: number;
  responsibleQualification: number;
  registrationStatusDescription: string;
  streetTypeDescription: string;
  registrationStatusReasonDescription: string;
  headOfficeOrBranchDescription: string;
}
