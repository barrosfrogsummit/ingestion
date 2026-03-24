import PartialClass from "src/domain/base/partial";

export default class AddressByCep extends PartialClass{
    postalCode: string;
    street: string;
    complement?: string;
    unit?: string;
    neighborhood: string;
    city: string;
    stateCode: string;
    state: string;
    region: string;
    ibgeCode: string;
    giaCode?: string;
    areaCode: string;
    siafiCode: string;
  }
  