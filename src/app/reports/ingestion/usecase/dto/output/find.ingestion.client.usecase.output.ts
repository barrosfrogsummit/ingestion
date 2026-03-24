import PartialClass from 'src/domain/base/partial'
import IngestionClient from '../../../domain/entities/Ingestion.client.entity'

export type IngestionClientListItem = IngestionClient & { campaignCount: number }

export default class FindIngestionClientUsecaseOutput extends PartialClass {
  total: number
  page: number
  itemsPerPage: number
  pages: number
  items: IngestionClientListItem[]
}
