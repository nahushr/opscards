import type { OpsCardProps } from "../../types";
import { CardFrame, Icon } from "../Content/shared";
import { formatMetricDisplayValue } from "./utils/metricFormatters";
import type { MetricAlertCardData, MetricTone } from "./metricsTypes";

export type MetricAlertCardProps = OpsCardProps<MetricAlertCardData>;

const severityLabels: Record<MetricTone, string> = {
  success: "On track",
  warning: "Watch",
  critical: "Action needed",
  info: "Info",
  neutral: "Status",
};

/** Threshold watchlist for the operational KPIs that need the most attention. */
export function MetricAlertCard({ data, ...props }: MetricAlertCardProps): JSX.Element {
  const valueOptions = { locale: data.locale, currency: data.currency, currencyDisplay: data.currencyDisplay, format: data.format };
  const criticalCount = data.items.filter((item) => item.severity === "critical").length;

  return (
    <CardFrame data={data} variant="metric-alert" ariaLabel={`${data.title}: ${criticalCount} critical indicators`} {...props}>
      <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">Threshold watch</span><h3 className="ops-kpi__title">{data.title}</h3></div><span className={`ops-kpi__status ${criticalCount > 0 ? "ops-kpi__status--critical" : "ops-kpi__status--success"}`}>{criticalCount > 0 ? `${criticalCount} need attention` : "All on track"}</span></div>
      {data.subtitle && <p className="ops-kpi__detail ops-kpi-alert__subtitle">{data.subtitle}</p>}
      <ul className="ops-kpi-alert__list">
        {data.items.map((item) => (
          <li key={item.id ?? item.label} className={`ops-kpi-alert__item ops-kpi-alert__item--${item.severity}`}>
            <span className={`ops-kpi-alert__icon ops-kpi-alert__icon--${item.severity}`}><Icon name={item.severity === "critical" ? "trend" : item.severity === "warning" ? "clock" : "check"} size={15} /></span>
            <span className="ops-kpi-alert__copy"><strong>{item.label}</strong>{item.detail && <small>{item.detail}</small>}</span>
            <span className="ops-kpi-alert__numbers"><strong>{formatMetricDisplayValue(item.value, { ...valueOptions, format: item.format ?? data.format, currency: item.currency ?? data.currency })}</strong><small>{severityLabels[item.severity]} · limit {formatMetricDisplayValue(item.threshold, { ...valueOptions, format: item.format ?? data.format, currency: item.currency ?? data.currency })}</small></span>
          </li>
        ))}
      </ul>
    </CardFrame>
  );
}
