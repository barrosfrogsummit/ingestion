export default class NumberHelper {
  static parseOrDefault(value: string): number {
    const parsedValue = parseFloat(value)
    return isNaN(parsedValue) ? 0 : parsedValue
  }

  static calculatePercentage(current: number, target: number): number {
    if (target === 0) {
      return 0
    }

    const percentage = (current / target) * 100
    return parseFloat(percentage.toFixed(2))
  }

  static safeDivide(a?: number, b?: number): number {
    const n1 = NumberHelper.toNumber(a)
    const n2 = NumberHelper.toNumber(b)
    return n2 > 0 ? n1 / n2 : 0
  }

  static isNumericString(value: string): boolean {
    const numericRegex = /^[0-9]+$/
    return numericRegex.test(value)
  }

  static getRandomNumber(max: number): number {
    return parseFloat((Math.random() * max).toFixed(1))
  }

  static toNumber = (value: unknown): number => {
    if (value === null || value === undefined) return 0
    const n = Number(value)
    return Number.isFinite(n) ? n : 0
  }
}
