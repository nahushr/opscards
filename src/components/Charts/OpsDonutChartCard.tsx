import { OpsText } from "../Primitives/typography";
import { PieChart } from "@mui/x-charts/PieChart";
import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsDonutChartData } from "./types";

const interpolate = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

export type OpsDonutChartCardProps = OpsCardProps<OpsDonutChartData>;

export function OpsDonutChartCard({ data, ...props }: OpsDonutChartCardProps): JSX.Element {
  const segments = data.segments.filter((segment) => Number.isFinite(segment.value) && segment.value > 0);

  return (
    <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
      {segments.length > 0 ? (
        <>
          <div className="ops-chart-card__donut">
            <PieChart
              title={data.title}
              desc={data.subtitle}
              height={data.height ?? 250}
              hideLegend
              series={[{
                id: data.id ?? "ops-donut",
                innerRadius: data.innerRadius ?? 68,
                outerRadius: "88%",
                paddingAngle: 3,
                cornerRadius: 4,
                data: segments.map((segment, index) => ({
                  id: segment.id ?? `segment-${index + 1}`,
                  label: segment.label,
                  value: segment.value,
                  color: segment.color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length],
                })),
              }]}
            />
            {data.centerValue && (
              <div className="ops-chart-card__donut-center" aria-hidden="true">
                <OpsText kind="heading" component="strong" sx={{ color: "var(--ops-chart-ink, #28362d)", fontSize: "22px", fontWeight: 750, letterSpacing: "-.04em" }}>{data.centerValue}</OpsText>
                {data.centerLabel && <OpsText kind="caption" component="span" sx={{ color: "var(--ops-chart-muted, #7b867b)", fontSize: "11px" }}>{data.centerLabel}</OpsText>}
              </div>
            )}
          </div>
          <ul className="ops-chart-card__legend" aria-label={interpolate(data.labels.breakdownAriaTemplate, { title: data.title })}>
            {segments.map((segment, index) => (
              <li key={segment.id ?? segment.label}>
                <span
                  className="ops-chart-card__legend-dot"
                  style={{ backgroundColor: segment.color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length] }}
                  aria-hidden="true"
                />
                <OpsText kind="caption" component="span" className="ops-chart-card__legend-label" sx={{ color: "var(--ops-chart-muted, #6f7b70)", fontSize: "12px" }}>{segment.label}</OpsText>
                <OpsText kind="body" component="strong" sx={{ color: "var(--ops-chart-ink, #344236)", fontSize: "12px", fontWeight: 700 }}>{formatOpsChartValue(segment.value, data)}</OpsText>
              </li>
            ))}
          </ul>
        </>
      ) : <OpsChartEmptyState labels={data.labels} />}
    </OpsChartFrame>
  );
}
