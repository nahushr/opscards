import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";
import { formatMetricDisplayValue } from "./utils/metricFormatters";
import type { MetricFunnelCardData } from "./metricsTypes";

export type MetricFunnelCardProps = OpsCardProps<MetricFunnelCardData>;

const funnelColors = ["#16836d", "#368e80", "#639b88", "#92a989", "#c1b26f"];

/** Sequential conversion card for a sales, fulfillment, or onboarding funnel. */
export function MetricFunnelCard({ data, ...props }: MetricFunnelCardProps): JSX.Element {
  const maximum = Math.max(0, ...data.stages.map((stage) => stage.value));
  const valueOptions = { locale: data.locale, format: "number" as const };

  return (
    <CardFrame data={data} variant="metric-funnel" ariaLabel={`${data.title} funnel with ${data.stages.length} stages`} {...props}>
      <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">Conversion path</span><h3 className="ops-kpi__title">{data.title}</h3></div><span className="ops-kpi__count">{data.stages.length} stages</span></div>
      {data.subtitle && <p className="ops-kpi__detail ops-kpi-funnel__subtitle">{data.subtitle}</p>}
      <ol className="ops-kpi-funnel__list">
        {data.stages.map((stage, index) => {
          const previous = data.stages[index - 1];
          const conversion = previous && previous.value > 0 ? (stage.value / previous.value) * 100 : 100;
          const width = maximum > 0 ? Math.max(stage.value > 0 ? 4 : 0, (stage.value / maximum) * 100) : 0;
          return (
            <li key={stage.id ?? stage.label}>
              <div className="ops-kpi-funnel__row"><span className="ops-kpi-funnel__stage"><b>{String(index + 1).padStart(2, "0")}</b>{stage.label}</span><strong>{formatMetricDisplayValue(stage.value, valueOptions)}</strong></div>
              <div className="ops-kpi-funnel__track"><span style={{ width: `${width}%`, backgroundColor: stage.color ?? funnelColors[index % funnelColors.length] }} /></div>
              <div className="ops-kpi-funnel__meta"><span>{stage.detail ?? ""}</span>{previous && <span>{Math.round(conversion)}% from previous</span>}</div>
            </li>
          );
        })}
      </ol>
    </CardFrame>
  );
}
