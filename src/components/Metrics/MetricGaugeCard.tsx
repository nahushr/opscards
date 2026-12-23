import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";
import { formatMetricDisplayValue } from "./utils/metricFormatters";
import type { MetricGaugeCardData } from "./metricsTypes";

export type MetricGaugeCardProps = OpsCardProps<MetricGaugeCardData>;

/** Radial gauge for capacity, quality, utilization, or other bounded values. */
export function MetricGaugeCard({ data, ...props }: MetricGaugeCardProps): JSX.Element {
  const min = data.min ?? 0;
  const span = Math.max(0, data.max - min);
  const progress = span > 0 ? Math.min(100, Math.max(0, ((data.value - min) / span) * 100)) : 0;
  const radius = 47;
  const circumference = 2 * Math.PI * radius;
  const direction = data.thresholds?.direction ?? "higher-is-risky";
  const critical = direction === "higher-is-risky" ? data.value >= (data.thresholds?.critical ?? Infinity) : data.value <= (data.thresholds?.critical ?? -Infinity);
  const warning = direction === "higher-is-risky" ? data.value >= (data.thresholds?.warning ?? Infinity) : data.value <= (data.thresholds?.warning ?? -Infinity);
  const tone = critical ? "critical" : warning ? "warning" : "success";
  const options = { locale: data.locale, currency: data.currency, currencyDisplay: data.currencyDisplay, format: data.format };
  return <CardFrame data={data} variant="metric-gauge" ariaLabel={`${data.title}: ${formatMetricDisplayValue(data.value, options)} of ${formatMetricDisplayValue(data.max, options)}`} {...props}>
    <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">Bounded performance</span><h3 className="ops-kpi__title">{data.title}</h3></div><span className={`ops-kpi__status ops-kpi__status--${tone}`}>{data.status ?? (critical ? "Critical" : warning ? "Watch" : "In range")}</span></div>
    <div className={`ops-kpi-gauge__visual ops-kpi-gauge__visual--${tone}`}>
      <svg viewBox="0 0 120 120" role="img" aria-label={`${Math.round(progress)} percent of scale`}><circle cx="60" cy="60" r={radius} className="ops-kpi-gauge__track" /><circle cx="60" cy="60" r={radius} className="ops-kpi-gauge__value" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress / 100)} /></svg>
      <strong>{formatMetricDisplayValue(data.value, options)}<small>{data.unitLabel}</small></strong>
    </div>
    <div className="ops-kpi-gauge__scale"><span>{formatMetricDisplayValue(min, options)}</span><span>{formatMetricDisplayValue(data.max, options)}</span></div>
    {data.detail && <p className="ops-kpi__detail">{data.detail}</p>}
  </CardFrame>;
}
