import Ingestion from '../../../domain/entities/Ingestion.client.entity'

export default class FindIngestionUseCaseOutput {
  total: number
  page: number
  itemsPerPage: number
  pages: number
  items: Ingestion[]
}
