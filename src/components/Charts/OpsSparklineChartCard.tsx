import { SparkLineChart } from "@mui/x-charts/SparkLineChart";
import { OpsText } from "../Primitives/typography";
import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue } from "./utils";
import type { OpsSparklineChartData } from "./types";

const interpolate = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

export type OpsSparklineChartCardProps = OpsCardProps<OpsSparklineChartData>;

/** Compact trend card for dashboards and dense operational summaries. */
export function OpsSparklineChartCard({ data, ...props }: OpsSparklineChartCardProps): JSX.Element {
  const values = data.values.filter(Number.isFinite);
  const latest = values.at(-1);
  const previous = values.at(-2);
  const change = latest != null && previous != null ? latest - previous : undefined;
  const color = data.color ?? "var(--app-primary, #16836d)";

  return (
    <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
      {values.length > 0 ? (
        <>
          <div className="ops-chart-card__sparkline-summary">
            <OpsText
              kind="heading"
              component="strong"
              className="ops-chart-card__sparkline-value"
              sx={{
                color: "var(--ops-chart-ink, #27382e)",
                fontSize: "clamp(24px, 4vw, 30px)",
                fontWeight: 750,
                letterSpacing: "-.04em",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {formatOpsChartValue(latest!, data)}
            </OpsText>
            {change != null && (
              <OpsText
                kind="inherit"
                component="span"
                className={`ops-chart-card__sparkline-change ${change < 0 ? "is-negative" : "is-positive"}`}
                sx={{
                  color: change < 0 ? "var(--app-error, #a74343)" : "var(--app-success, #176443)",
                  fontSize: "11px",
                  fontWeight: 700,
                }}
              >
                {interpolate(data.labels.trendComparisonTemplate, {
                  change: `${change > 0 ? "+" : change < 0 ? "−" : ""}${formatOpsChartValue(Math.abs(change), data)}`,
                })}
              </OpsText>
            )}
          </div>
          <div className="ops-chart-card__sparkline" aria-label={interpolate(data.labels.trendAriaTemplate, { title: data.title })}>
            {data.plotType === "bar" ? (
              <SparkLineChart
                data={[...values]}
                plotType="bar"
                height={data.height ?? 92}
                color={color}
                showTooltip
                showHighlight
                valueFormatter={(value) => value == null ? "" : formatOpsChartValue(value, data)}
              />
            ) : (
              <SparkLineChart
                data={[...values]}
                plotType="line"
                height={data.height ?? 92}
                color={color}
                area={data.area ?? true}
                curve="monotoneX"
                showTooltip
                showHighlight
                valueFormatter={(value) => value == null ? "" : formatOpsChartValue(value, data)}
              />
            )}
          </div>
        </>
      ) : <OpsChartEmptyState labels={data.labels} />}
    </OpsChartFrame>
  );
}
