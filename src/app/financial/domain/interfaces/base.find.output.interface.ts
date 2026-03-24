export default interface BaseFindOutput<Entity> {
  total: number
  page: number
  itemsPerPage: number
  pages: number
  items: Entity[]
}
