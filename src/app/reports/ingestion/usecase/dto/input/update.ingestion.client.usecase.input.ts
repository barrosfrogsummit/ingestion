import PartialClass from 'src/domain/base/partial'

export default class UpdateIngestionClientUseCaseInput extends PartialClass {
  clientId: number
  segmentId: number
}

