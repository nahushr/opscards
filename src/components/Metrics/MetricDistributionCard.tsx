import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";
import { formatMetricDisplayValue } from "./utils/metricFormatters";
import type { MetricDistributionCardData } from "./metricsTypes";

export type MetricDistributionCardProps = OpsCardProps<MetricDistributionCardData>;

/** Histogram-style distribution summary with median and high-percentile markers. */
export function MetricDistributionCard({ data, ...props }: MetricDistributionCardProps): JSX.Element {
  const max = Math.max(1, ...data.buckets.map((bucket) => bucket.value));
  const options = { locale: data.locale, currency: data.currency, currencyDisplay: data.currencyDisplay, format: data.format };
  return <CardFrame data={data} variant="metric-distribution" ariaLabel={`${data.title} distribution`} {...props}>
    <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">Value distribution</span><h3 className="ops-kpi__title">{data.title}</h3></div><span className="ops-kpi__count">{data.buckets.length} ranges</span></div>
    {data.subtitle && <p className="ops-kpi__detail">{data.subtitle}</p>}
    <div className="ops-kpi-distribution__chart" role="img" aria-label={data.buckets.map((bucket) => `${bucket.label}: ${bucket.value}`).join(", ")}>
      {data.buckets.map((bucket, index) => <div key={bucket.id ?? bucket.label} className="ops-kpi-distribution__bucket"><div className="ops-kpi-distribution__bar-wrap"><span style={{ height: `${Math.max(4, bucket.value / max * 100)}%`, opacity: 0.55 + (index / Math.max(1, data.buckets.length - 1)) * 0.45 }} /><b>{bucket.value.toLocaleString(data.locale ?? "en-US")}</b></div><small>{bucket.label}</small></div>)}
    </div>
    <div className="ops-kpi-distribution__stats">{data.median !== undefined && <div><span>Median</span><strong>{formatMetricDisplayValue(data.median, options)}{data.unitLabel ? ` ${data.unitLabel}` : ""}</strong></div>}{data.percentile90 !== undefined && <div><span>90th percentile</span><strong>{formatMetricDisplayValue(data.percentile90, options)}{data.unitLabel ? ` ${data.unitLabel}` : ""}</strong></div>}</div>
    {data.detail && <p className="ops-kpi__detail">{data.detail}</p>}
  </CardFrame>;
}
