import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";
import { formatMetricDisplayValue } from "./utils/metricFormatters";
import type { MetricComparisonCardData } from "./metricsTypes";

export type MetricComparisonCardProps = OpsCardProps<MetricComparisonCardData>;

/** Side-by-side period comparison for a compact group of related KPIs. */
export function MetricComparisonCard({ data, ...props }: MetricComparisonCardProps): JSX.Element {
  return (
    <CardFrame data={data} variant="metric-comparison" ariaLabel={`${data.title} period comparison`} {...props}>
      <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">Period comparison</span><h3 className="ops-kpi__title">{data.title}</h3></div><span className="ops-kpi__count">{data.items.length} measures</span></div>
      <div className="ops-kpi-comparison__periods"><span>{data.currentPeriodLabel}</span><span>{data.previousPeriodLabel}</span></div>
      <ul className="ops-kpi-comparison__list">
        {data.items.map((item) => {
          const delta = item.currentValue - item.previousValue;
          const percent = item.previousValue === 0 ? null : (delta / Math.abs(item.previousValue)) * 100;
          const direction = item.direction ?? "higher-is-better";
          const positive = direction === "neutral" ? delta >= 0 : direction === "lower-is-better" ? delta <= 0 : delta >= 0;
          const max = Math.max(Math.abs(item.currentValue), Math.abs(item.previousValue), 1);
          const options = { locale: item.locale ?? data.locale, currency: item.currency, currencyDisplay: item.currencyDisplay ?? data.currencyDisplay, format: item.format };
          return <li key={item.id ?? item.label}>
            <div className="ops-kpi-comparison__top"><strong>{item.label}</strong><span className={positive ? "is-positive" : "is-negative"}>{percent === null ? "New" : `${delta >= 0 ? "+" : ""}${percent.toFixed(1)}%`}</span></div>
            <div className="ops-kpi-comparison__bars" aria-label={`${item.label}: ${formatMetricDisplayValue(item.currentValue, options)} current and ${formatMetricDisplayValue(item.previousValue, options)} previous`}>
              <span><i style={{ width: `${Math.max(2, Math.abs(item.currentValue) / max * 100)}%` }} /><b>{formatMetricDisplayValue(item.currentValue, options)}</b></span>
              <span><i style={{ width: `${Math.max(2, Math.abs(item.previousValue) / max * 100)}%` }} /><b>{formatMetricDisplayValue(item.previousValue, options)}</b></span>
            </div>
            {item.detail && <small className="ops-kpi-comparison__detail">{item.detail}</small>}
          </li>;
        })}
      </ul>
    </CardFrame>
  );
}
