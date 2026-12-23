import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";
import { formatMetricDisplayValue } from "./utils/metricFormatters";
import type { MetricBreakdownCardData } from "./metricsTypes";

export type MetricBreakdownCardProps = OpsCardProps<MetricBreakdownCardData>;

const defaultSegmentColors = ["#16836d", "#4a8bd8", "#d39b45", "#8a70c9", "#c36b64", "#6c9b73"];

/** Compact mix card with a proportional stacked rail and a labeled breakdown. */
export function MetricBreakdownCard({ data, ...props }: MetricBreakdownCardProps): JSX.Element {
  const segments = data.segments.map((segment) => ({ ...segment, value: Math.max(0, segment.value) }));
  const computedTotal = segments.reduce((sum, segment) => sum + segment.value, 0);
  const total = Math.max(0, data.totalValue ?? computedTotal);
  const valueOptions = { locale: data.locale, currency: data.currency, currencyDisplay: data.currencyDisplay, format: data.format };

  return (
    <CardFrame data={data} variant="metric-breakdown" ariaLabel={`${data.title}: ${formatMetricDisplayValue(total, valueOptions)}`} {...props}>
      <div className="ops-kpi__heading">
        <div><span className="ops-kpi__eyebrow">{data.subtitle ?? "Composition"}</span><h3 className="ops-kpi__title">{data.title}</h3></div>
        <div className="ops-kpi-breakdown__total"><strong>{formatMetricDisplayValue(total, valueOptions)}</strong><span>{data.totalLabel ?? "total"}</span></div>
      </div>
      <div className="ops-kpi-breakdown__stack" role="img" aria-label={segments.map((segment) => `${segment.label} ${segment.value}`).join(", ")}>
        {segments.map((segment, index) => {
          const share = computedTotal > 0 ? (segment.value / computedTotal) * 100 : 0;
          return <span key={segment.id ?? segment.label} style={{ width: `${share}%`, backgroundColor: segment.color ?? defaultSegmentColors[index % defaultSegmentColors.length] }} />;
        })}
      </div>
      <ul className="ops-kpi-breakdown__list">
        {segments.map((segment, index) => {
          const share = computedTotal > 0 ? (segment.value / computedTotal) * 100 : 0;
          return (
            <li key={segment.id ?? segment.label}>
              <span className="ops-kpi-breakdown__label"><i style={{ backgroundColor: segment.color ?? defaultSegmentColors[index % defaultSegmentColors.length] }} />{segment.label}</span>
              <span className="ops-kpi-breakdown__value">{formatMetricDisplayValue(segment.value, valueOptions)}<small>{Math.round(share)}%</small></span>
            </li>
          );
        })}
      </ul>
      {data.detail && <p className="ops-kpi__detail">{data.detail}</p>}
    </CardFrame>
  );
}
