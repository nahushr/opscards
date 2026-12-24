import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsHistogramChartData } from "./types";

export type OpsHistogramChartCardProps = OpsCardProps<OpsHistogramChartData>;

/** Distribution of observations across caller-defined numeric bins. */
export function OpsHistogramChartCard({ data, ...props }: OpsHistogramChartCardProps): JSX.Element {
  const bins = data.bins.filter((bin) => Number.isFinite(bin.value) && bin.value >= 0);
  const max = Math.max(0, ...bins.map((bin) => bin.value));
  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {bins.length ? <div className="ops-chart-card__custom ops-chart-card__histogram" role="img" aria-label={data.title} style={{ minHeight: data.height ?? 270 }}>
      <div className="ops-chart-card__histogram-bars">{bins.map((bin, index) => <div className="ops-chart-card__histogram-bin" key={`${bin.label}-${index}`} title={`${bin.label}: ${formatOpsChartValue(bin.value, data)}`}>
        <strong>{formatOpsChartValue(bin.value, data)}</strong><div className="ops-chart-card__histogram-track"><span style={{ height: `${max ? Math.max(2, (bin.value / max) * 100) : 0}%`, background: bin.color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length] }} /></div><span>{bin.label}</span>
      </div>)}</div>
    </div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
