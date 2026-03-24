export default class ReportHelper {
  static getReportHashByUrl(url: string): string {
    const segments = url.split('/')
    return segments[segments.length - 1]
  }

  static getCpa(conversions: number, parsedSpend: number) {
    return conversions > 0 ? parsedSpend / conversions : 0
  }
  static getCpv(parsedSpend: number, thruplayVideoViews: number) {
    return thruplayVideoViews > 0 ? parsedSpend / thruplayVideoViews : 0
  }
  static getCpma(parsedSpend: number, reach: number) {
    return parsedSpend && reach ? (parsedSpend / reach) * 1000 : 0
  }
  static getCpm(parsedSpend: number, impressions: number) {
    return impressions ? (parsedSpend / impressions) * 1000 : 0
  }
  static getCpc(parsedSpend: number, clicks: number) {
    return clicks && parsedSpend ? parsedSpend / clicks : 0
  }
  static getCpe(parsedSpend: number, engagements: number) {
    return engagements > 0 ? parsedSpend / engagements : 0
  }
  static getCtr(clicks: number, impressions: number) {
    return clicks && impressions ? (clicks / impressions) * 100 : 0
  }
  static getFrequency(impressions: number, reach: number): number {
    return reach > 0 ? impressions / reach : 0
  }
}
