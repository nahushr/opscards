import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";
import { formatMetricDisplayValue } from "./utils/metricFormatters";
import type { MetricAnomalyCardData } from "./metricsTypes";

export type MetricAnomalyCardProps = OpsCardProps<MetricAnomalyCardData>;

/** Actual series against an expected band, highlighting points outside range. */
export function MetricAnomalyCard({ data, ...props }: MetricAnomalyCardProps): JSX.Element {
  const points = data.points;
  const values = points.flatMap((point) => [point.actual, point.expected, point.lowerBound, point.upperBound]);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const span = Math.max(1, max - min);
  const width = 560;
  const height = 142;
  const x = (index: number) => points.length <= 1 ? width / 2 : 8 + index * (width - 16) / (points.length - 1);
  const y = (value: number) => height - 8 - ((value - min) / span) * (height - 16);
  const line = points.map((point, index) => `${x(index)},${y(point.actual)}`).join(" ");
  const upper = points.map((point, index) => `${x(index)},${y(point.upperBound)}`).join(" ");
  const lower = [...points].reverse().map((point, reverseIndex) => `${x(points.length - 1 - reverseIndex)},${y(point.lowerBound)}`).join(" ");
  const anomalyIndexes = points.map((point, index) => point.actual < point.lowerBound || point.actual > point.upperBound ? index : -1).filter((index) => index >= 0);
  const options = { locale: data.locale, currency: data.currency, currencyDisplay: data.currencyDisplay, format: data.format };
  return <CardFrame data={data} variant="metric-anomaly" ariaLabel={`${data.title}, ${data.anomalyCount ?? anomalyIndexes.length} anomalies`} {...props}>
    <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">Expected range monitoring</span><h3 className="ops-kpi__title">{data.title}</h3></div><span className={`ops-kpi__status ops-kpi__status--${anomalyIndexes.length ? "warning" : "success"}`}>{data.anomalyCount ?? anomalyIndexes.length} anomalies</span></div>
    {data.subtitle && <p className="ops-kpi__detail">{data.subtitle}</p>}
    <div className="ops-kpi-anomaly__chart"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Actual values compared with expected operating range"><polygon points={`${upper} ${lower}`} className="ops-kpi-anomaly__band" /><polyline points={points.map((point, index) => `${x(index)},${y(point.expected)}`).join(" ")} className="ops-kpi-anomaly__expected" /><polyline points={line} className="ops-kpi-anomaly__actual" />{points.map((point, index) => <circle key={`${point.label}-${index}`} cx={x(index)} cy={y(point.actual)} r={anomalyIndexes.includes(index) ? 4.5 : 2.5} className={anomalyIndexes.includes(index) ? "ops-kpi-anomaly__dot ops-kpi-anomaly__dot--alert" : "ops-kpi-anomaly__dot"} />)}</svg></div>
    <div className="ops-kpi-anomaly__labels">{points.map((point) => <span key={point.label}>{point.label}</span>)}</div>
    <div className="ops-kpi__footer"><span>Latest {points.length ? formatMetricDisplayValue(points[points.length - 1].actual, options) : "—"}</span><span>Expected band shown in green</span></div>
    {data.detail && <p className="ops-kpi__detail">{data.detail}</p>}
  </CardFrame>;
}
