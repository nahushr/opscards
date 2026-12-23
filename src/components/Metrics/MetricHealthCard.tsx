import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";
import { clampMetricProgress } from "./utils/metricFormatters";
import type { MetricHealthCardData, MetricTone } from "./metricsTypes";

export type MetricHealthCardProps = OpsCardProps<MetricHealthCardData>;

function scoreTone(score: number): MetricTone {
  if (score >= 85) return "success";
  if (score >= 65) return "warning";
  return "critical";
}

/** Composite operational health score with a radial score and contributing factors. */
export function MetricHealthCard({ data, ...props }: MetricHealthCardProps): JSX.Element {
  const maximum = data.maxScore ?? 100;
  const score = Math.max(0, Math.min(maximum, Number.isFinite(data.score) ? data.score : 0));
  const progress = clampMetricProgress(score, maximum);
  const circumference = 2 * Math.PI * 31;
  const tone = scoreTone(progress);

  return (
    <CardFrame data={data} variant="metric-health" ariaLabel={`${data.title}: ${score} of ${maximum}, ${data.status}`} {...props}>
      <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">Operations overview</span><h3 className="ops-kpi__title">{data.title}</h3></div><span className={`ops-kpi__status ops-kpi__status--${tone}`}>{data.status}</span></div>
      <div className="ops-kpi-health__overview">
        <div className={`ops-kpi-health__ring ops-kpi-health__ring--${tone}`}>
          <svg viewBox="0 0 76 76" aria-hidden="true">
            <circle className="ops-kpi-health__ring-bg" cx="38" cy="38" r="31" />
            <circle className="ops-kpi-health__ring-value" cx="38" cy="38" r="31" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress / 100)} />
          </svg>
          <strong>{Math.round(progress)}<small>%</small></strong>
        </div>
        <p>{data.summary ?? "Composite score across the selected operational signals."}</p>
      </div>
      <ul className="ops-kpi-health__factors">
        {data.factors.map((factor) => {
          const factorMax = factor.maxScore ?? 100;
          const factorProgress = clampMetricProgress(factor.score, factorMax);
          return (
            <li key={factor.id ?? factor.label}>
              <span className="ops-kpi-health__factor-label">{factor.label}{factor.detail && <small>{factor.detail}</small>}</span>
              <span className="ops-kpi-health__factor-track"><i className={`ops-kpi-health__factor-fill ops-kpi-health__factor-fill--${factor.tone ?? scoreTone(factorProgress)}`} style={{ width: `${factorProgress}%` }} /></span>
              <strong>{Math.round(factorProgress)}</strong>
            </li>
          );
        })}
      </ul>
    </CardFrame>
  );
}
