export default class IngestionHelper {
  static async getUniqueMonths(
    dates: (string | Date)[],
  ): Promise<{ month: number; year: number }[]> {
    const uniqueSet = new Set<string>()

    for (const d of dates) {
      const date = new Date(d)
      const year = date.getFullYear()
      const month = date.getMonth() + 1 // getMonth é 0-based
      uniqueSet.add(`${year}-${month}`)
    }

    // Converter de volta em objetos
    return Array.from(uniqueSet).map((ym) => {
      const [year, month] = ym.split('-').map(Number)
      return { year, month }
    })
  }
}
