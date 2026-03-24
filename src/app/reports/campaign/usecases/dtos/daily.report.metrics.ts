import PartialClass from 'src/domain/base/partial';
import DailyReportMetricsItem from './daily.report.metric.item';

export default class DailyReportMetrics extends PartialClass {
  impressions?: DailyReportMetricsItem[];
  cpm?: DailyReportMetricsItem[];
  cpc?: DailyReportMetricsItem[];
  cpv?: DailyReportMetricsItem[];
  cpa?: DailyReportMetricsItem[];
  cpe?: DailyReportMetricsItem[];
  cpd?: DailyReportMetricsItem[];
  viewability?: DailyReportMetricsItem[];
  cpale?: DailyReportMetricsItem[];
  ecpcl?: DailyReportMetricsItem[];
  openRate?: DailyReportMetricsItem[];
}
