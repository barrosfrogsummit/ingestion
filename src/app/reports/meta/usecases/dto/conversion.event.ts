import PartialClass from 'src/domain/base/partial';

export default class ConversionEvent implements PartialClass {
  id: string;
  name: string;
  type: string;
}
