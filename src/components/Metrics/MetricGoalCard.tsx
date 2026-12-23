import type { OpsCardProps } from "../../types";
import { CardFrame, Icon } from "../Content/shared";
import { formatMetricDisplayValue } from "./utils/metricFormatters";
import type { MetricGoalCardData } from "./metricsTypes";

export type MetricGoalCardProps = OpsCardProps<MetricGoalCardData>;

/** Target-attainment card for revenue, SLA, quota, or inventory goals. */
export function MetricGoalCard({ data, ...props }: MetricGoalCardProps): JSX.Element {
  const progress = data.target > 0 ? Math.max(0, (data.value / data.target) * 100) : 0;
  const tone = data.tone ?? (progress >= 100 ? "success" : progress >= 80 ? "info" : "warning");
  const valueOptions = { locale: data.locale, currency: data.currency, currencyDisplay: data.currencyDisplay, format: data.format };
  const remainder = Math.max(0, data.target - data.value);

  return (
    <CardFrame data={data} variant="metric-goal" ariaLabel={`${data.title}: ${Math.round(progress)} percent of target`} {...props}>
      <div className="ops-kpi__heading">
        <div>
          <span className="ops-kpi__eyebrow">{data.title}</span>
          <h3 className="ops-kpi__title">{data.label}</h3>
        </div>
        <span className={`ops-kpi__status ops-kpi__status--${tone}`}><Icon name={progress >= 100 ? "check" : "trend"} size={14} />{data.targetLabel ?? `${Math.round(progress)}% of goal`}</span>
      </div>
      <div className="ops-kpi-goal__numbers">
        <strong>{formatMetricDisplayValue(data.value, valueOptions)}</strong>
        <span>of {formatMetricDisplayValue(data.target, valueOptions)}</span>
      </div>
      <div className={`ops-kpi-goal__track ops-kpi-goal__track--${tone}`} role="progressbar" aria-label={`${data.label} target progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round(progress))}>
        <span style={{ width: `${Math.min(100, progress)}%` }} />
      </div>
      <div className="ops-kpi__footer">
        <span>{remainder > 0 ? `${formatMetricDisplayValue(remainder, valueOptions)} to target` : "Target reached"}</span>
        {data.periodLabel && <span>{data.periodLabel}</span>}
      </div>
      {data.detail && <p className="ops-kpi__detail">{data.detail}</p>}
    </CardFrame>
  );
}
