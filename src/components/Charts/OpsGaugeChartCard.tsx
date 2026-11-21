import { Gauge } from "@mui/x-charts/Gauge";
import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue } from "./utils";
import type { OpsGaugeChartData } from "./types";

export type OpsGaugeChartCardProps = OpsCardProps<OpsGaugeChartData>;

/** Gauge chart card for a single target, capacity, or service-level measure. */
export function OpsGaugeChartCard({ data, ...props }: OpsGaugeChartCardProps): JSX.Element {
  const valueMin = data.valueMin ?? 0;
  const valueMax = Math.max(valueMin + 1, data.valueMax ?? 100);
  const isValid = Number.isFinite(data.value);
  const value = isValid ? Math.min(valueMax, Math.max(valueMin, data.value)) : null;
  const progress = value == null ? 0 : (value - valueMin) / (valueMax - valueMin);
  const color = data.color ?? (progress >= 0.9
    ? "var(--app-success, var(--app-primary, #16836d))"
    : progress >= 0.7
      ? "var(--app-warning, #d59a45)"
      : "var(--app-error, #b56359)");

  return (
    <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
      {value == null ? <OpsChartEmptyState labels={data.labels} /> : (
        <div className="ops-chart-card__gauge">
          <Gauge
            title={data.title}
            desc={data.subtitle}
            value={value}
            valueMin={valueMin}
            valueMax={valueMax}
            startAngle={-110}
            endAngle={110}
            innerRadius="74%"
            outerRadius="94%"
            cornerRadius="50%"
            text={() => formatOpsChartValue(value, data)}
            sx={{
              width: "100%",
              maxWidth: 320,
              height: data.height ?? 230,
              margin: "0 auto",
              "& .MuiGauge-valueArc": { fill: color },
              "& .MuiGauge-referenceArc": { fill: "var(--ops-chart-reference, #e8eee8)" },
              "& .MuiGauge-valueText": {
                fill: "var(--ops-chart-ink, #26372d)",
                fontFamily: "var(--ops-text-font-family, var(--ops-font-sans, system-ui, sans-serif))",
                fontWeight: 750,
              },
            }}
          />
        </div>
      )}
    </OpsChartFrame>
  );
}
