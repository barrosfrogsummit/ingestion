export default class DateHelper {
  static getOnlyDateInIsoString(date: Date): string {
    return date.toISOString().split('T')[0]
  }

  static formatDateFromString(dateString: string): string {
    const date = new Date(dateString)
    return date.toISOString().split('T')[0]
  }

  static getDateInBrazilianFormat(): string {
    const currentDate = new Date()
    const day = currentDate.getDate().toString().padStart(2, '0')
    const month = (currentDate.getMonth() + 1).toString().padStart(2, '0')
    const year = currentDate.getFullYear().toString()
    return `${day}/${month}/${year}`
  }

  static dateToBrazilianFormat(date: Date): string {
    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear().toString()
    return `${day}/${month}/${year}`
  }

  static formatDate(date: Date): string {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  static hasPassed(date: Date, minutes: number): boolean {
    const futureDate = new Date(date.getTime() + minutes * 60 * 1000)
    return new Date() > futureDate
  }

  static parseDateWithoutTimezone(dateString?: string | null): Date | null {
    if (!dateString) return null

    const [year, month, day] = dateString.split('-').map(Number)

    if (!year || !month || !day) return null

    const date = new Date(year, month - 1, day)

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return null
    }

    return date
  }

  static normalizeDate(date: Date): Date {
    const normalized = new Date(date.valueOf()) // Cria uma copia
    normalized.setUTCHours(0, 0, 0, 0)
    return normalized
  }
}
