export default interface BaseFindInput<Filters> {
  page?: number
  itemsPerPage?: number
  sort?: string
  filters?: Filters
}
