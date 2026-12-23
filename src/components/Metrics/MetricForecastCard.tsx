import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";
import { clampMetricProgress, formatMetricDisplayValue } from "./utils/metricFormatters";
import type { MetricForecastCardData } from "./metricsTypes";

export type MetricForecastCardProps = OpsCardProps<MetricForecastCardData>;

/** Actual-versus-projection card with a caller-supplied forecast confidence range. */
export function MetricForecastCard({ data, ...props }: MetricForecastCardProps): JSX.Element {
  const valueOptions = { locale: data.locale, currency: data.currency, currencyDisplay: data.currencyDisplay, format: data.format };
  const delta = data.forecastValue - data.actualValue;
  const range = data.upperBound - data.lowerBound;
  const marker = range > 0 ? clampMetricProgress(data.forecastValue - data.lowerBound, range) : 50;

  return (
    <CardFrame data={data} variant="metric-forecast" ariaLabel={`${data.title}: forecast ${formatMetricDisplayValue(data.forecastValue, valueOptions)}`} {...props}>
      <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">Forecast</span><h3 className="ops-kpi__title">{data.title}</h3></div>{data.confidenceLabel && <span className="ops-kpi__status ops-kpi__status--info">{data.confidenceLabel}</span>}</div>
      <div className="ops-kpi-forecast__values">
        <div><span>{data.actualLabel}</span><strong>{formatMetricDisplayValue(data.actualValue, valueOptions)}</strong></div>
        <div><span>{data.forecastLabel}</span><strong>{formatMetricDisplayValue(data.forecastValue, valueOptions)}</strong></div>
      </div>
      <div className="ops-kpi-forecast__delta"><span>Projected change</span><strong className={delta >= 0 ? "is-positive" : "is-negative"}>{delta >= 0 ? "+" : ""}{formatMetricDisplayValue(delta, valueOptions)}</strong></div>
      <div className="ops-kpi-forecast__range">
        <div className="ops-kpi-forecast__range-track"><span style={{ left: "0%", width: "100%" }} /><i style={{ left: `${marker}%` }} /></div>
        <div className="ops-kpi-forecast__range-labels"><span>{formatMetricDisplayValue(data.lowerBound, valueOptions)}</span><span>{formatMetricDisplayValue(data.upperBound, valueOptions)}</span></div>
      </div>
      <div className="ops-kpi__footer"><span>{data.periodLabel ?? "Expected range"}</span><span>{data.detail ?? ""}</span></div>
    </CardFrame>
  );
}
