import IDailyReportMetricsItem from "../../domain/interfaces/daily.report.metrics.item.interface";

export default class DailyReportMetricsItem {
  date: string;
  value: number;

  constructor(data: IDailyReportMetricsItem) {
    this.date = data.date;
    this.value = parseFloat(data.value);
  }
}
