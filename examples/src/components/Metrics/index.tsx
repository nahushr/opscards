import type { ComponentType } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { makeMcpGuide } from "../mcpGuides";
import {
  MetricAlertCard,
  MetricAnomalyCard,
  MetricBreakdownCard,
  MetricCalendarHeatmapCard,
  MetricCard,
  MetricComparisonCard,
  MetricDistributionCard,
  MetricFunnelCard,
  MetricForecastCard,
  MetricGaugeCard,
  MetricGoalCard,
  MetricHealthCard,
  MetricLeaderboardCard,
  MetricRetentionCard,
  MetricScorecardCard,
  MetricSloCard,
  MetricWaterfallCard,
  type MetricAlertCardData,
  type MetricAnomalyCardData,
  type MetricBreakdownCardData,
  type MetricCalendarHeatmapCardData,
  type MetricCardData,
  type MetricComparisonCardData,
  type MetricDistributionCardData,
  type MetricFunnelCardData,
  type MetricForecastCardData,
  type MetricGaugeCardData,
  type MetricGoalCardData,
  type MetricHealthCardData,
  type MetricLeaderboardCardData,
  type MetricRetentionCardData,
  type MetricScorecardData,
  type MetricSloCardData,
  type MetricWaterfallCardData,
  type OpsCardProps,
} from "@simplishelf/opscards";
import {
  metricAlertExamples,
  metricAnomalyExamples,
  metricBreakdownExamples,
  metricCalendarExamples,
  metricComparisonExamples,
  metricDistributionExamples,
  metricFunnelExamples,
  metricForecastExamples,
  metricGaugeExamples,
  metricGoalExamples,
  metricGroups,
  metricHealthExamples,
  metricLeaderboardExamples,
  metricRetentionExamples,
  metricScorecardExamples,
  metricSloExamples,
  metricWaterfallExamples,
} from "./data";

const metricCardCount = metricGroups.reduce((count, group) => count + group.metrics.length, 0);
const featuredMetricGroups = metricGroups.map((group) => ({ ...group, metrics: group.metrics.slice(0, 3) }));

const metricCardExampleCode = `import { MetricCard, type MetricCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

// See the "Data" tab for all prop-driven MetricCardData examples.
export default function MetricCardDashboardExample({
  metricGroups,
}: {
  metricGroups: Array<{ title: string; metrics: MetricCardData[] }>;
}) {
  return (
    <div style={{ display: "grid", width: "100%", gap: 26 }}>
      {metricGroups.map((group) => (
        <section key={group.title} style={{ display: "grid", gap: 12 }}>
          <h3 style={{ margin: 0, color: "#173e2c", fontSize: 18, fontWeight: 700 }}>{group.title}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 16 }}>
            {group.metrics.map((metric) => <MetricCard key={metric.id ?? metric.label} data={metric} />)}
          </div>
        </section>
      ))}
    </div>
  );
}`;

interface KpiDataWithTitle { id?: string; title: string }
interface KpiDocConfig<TData extends KpiDataWithTitle> {
  id: string;
  name: string;
  dataType: string;
  description: string;
  tags: string[];
  schema: string;
  component: ComponentType<OpsCardProps<TData>>;
  examples: TData[];
}

function createKpiDoc<TData extends KpiDataWithTitle>(config: KpiDocConfig<TData>): ComponentDoc {
  const CardComponent = config.component;
  const code = `import { ${config.name}, type ${config.dataType} } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

// See the "Data" tab for the full prop-driven ${config.dataType} examples.
export default function ${config.name}Example({
  examples,
}: {
  examples: ${config.dataType}[];
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 330px), 1fr))", gap: 16, width: "100%" }}>
      {examples.map((data, index) => <${config.name} key={data.id ?? index} data={data} />)}
    </div>
  );
}`;

  return {
    id: config.id,
    name: config.name,
    category: "Metrics",
    description: config.description,
    tags: config.tags,
    props: [
      { name: "data", type: config.dataType, required: true, description: "Caller-owned KPI values, labels, and display settings." },
      { name: "onClick", type: "(data) => void", required: false, description: "Called when the card is clicked." },
      { name: "onHover", type: "(data) => void", required: false, description: "Called when the pointer enters the card." },
      { name: "className", type: "string", required: false, description: "Optional CSS class for layout or app styling." },
      { name: "style", type: "CSSProperties", required: false, description: "Optional inline sizing or positioning styles." },
    ],
    dataSchema: { name: config.dataType, description: config.description, rootType: config.dataType, typescriptInterface: config.schema },
    dataPreview: config.examples,
    code,
    render: () => (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 330px), 1fr))", gap: "16px", width: "100%" }}>
        {config.examples.map((data, index) => <CardComponent key={data.id ?? `${config.id}-${index}`} data={data} />)}
      </div>
    ),
  };
}

const baseMetricCard: ComponentDoc = {
  id: "metric-card",
  name: "MetricCard",
  category: "Metrics",
  description: `A compact single-value KPI tile with an optional change, comparison period, detail line, and sparkline. ${metricCardCount} regional operations examples are available in the fixture data.`,
  tags: ["KPI", "Analytics", "Sparkline", "Dashboard", `${metricCardCount} Data Examples`],
  props: [
    { name: "data", type: "MetricCardData", required: true, description: "Metric value, format, display copy, comparison, and optional sparkline points." },
    { name: "onClick", type: "(data) => void", required: false, description: "Called when the card is clicked." },
    { name: "onHover", type: "(data) => void", required: false, description: "Called when the pointer enters the card." },
    { name: "className", type: "string", required: false, description: "Optional CSS class override." },
    { name: "style", type: "CSSProperties", required: false, description: "Optional inline styling override." },
  ],
  dataSchema: { name: "MetricCardData", description: "Single KPI value with an optional trend series.", rootType: "MetricCardData" },
  dataPreview: metricGroups,
  code: metricCardExampleCode,
  render: () => (
    <div style={{ display: "grid", width: "100%", gap: "26px" }}>
      {featuredMetricGroups.map((group) => (
        <section key={group.title} style={{ display: "grid", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
            <h3 style={{ margin: 0, color: "#26342b", fontSize: "18px", fontWeight: 700 }}>{group.title}</h3>
            <span style={{ color: "#738078", fontSize: "12px", fontWeight: 650 }}>{group.metrics.length} examples</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: "16px" }}>
            {group.metrics.map((metric) => <MetricCard key={metric.id ?? metric.label} data={metric} />)}
          </div>
        </section>
      ))}
    </div>
  ),
};

export const metricsComponents: ComponentDoc[] = [
  baseMetricCard,
  createKpiDoc<MetricGoalCardData>({
    id: "metric-goal-card", name: "MetricGoalCard", dataType: "MetricGoalCardData",
    description: "Target-attainment card for quotas, sales plans, service levels, and replenishment goals, with progress, remaining amount, and period context.",
    tags: ["Goal", "Target", "Progress", "Quota"], component: MetricGoalCard, examples: metricGoalExamples,
    schema: "interface MetricGoalCardData extends RegionFormat { id?: string; title: string; label: string; value: number; target: number; format?: 'number' | 'currency' | 'percent'; currency?: string; targetLabel?: string; periodLabel?: string; detail?: string; tone?: MetricTone }",
  }),
  createKpiDoc<MetricBreakdownCardData>({
    id: "metric-breakdown-card", name: "MetricBreakdownCard", dataType: "MetricBreakdownCardData",
    description: "Proportional KPI mix card with a stacked rail, category totals, and caller-colored segments for channels, stock states, or costs.",
    tags: ["Breakdown", "Composition", "Mix", "Segmented"], component: MetricBreakdownCard, examples: metricBreakdownExamples,
    schema: "interface MetricBreakdownCardData extends RegionFormat { id?: string; title: string; subtitle?: string; totalLabel?: string; totalValue?: number; format?: MetricValueFormat; currency?: string; segments: Array<{ id?: string; label: string; value: number; color?: string; detail?: string }>; detail?: string }",
  }),
  createKpiDoc<MetricFunnelCardData>({
    id: "metric-funnel-card", name: "MetricFunnelCard", dataType: "MetricFunnelCardData",
    description: "Sequential conversion card that displays stage volumes, proportional bars, and conversion between adjacent stages.",
    tags: ["Funnel", "Conversion", "Pipeline", "Stages"], component: MetricFunnelCard, examples: metricFunnelExamples,
    schema: "interface MetricFunnelCardData extends RegionFormat { id?: string; title: string; subtitle?: string; stages: Array<{ id?: string; label: string; value: number; detail?: string; color?: string }> }",
  }),
  createKpiDoc<MetricHealthCardData>({
    id: "metric-health-card", name: "MetricHealthCard", dataType: "MetricHealthCardData",
    description: "Composite operations score with a radial health indicator and contributing signals for fulfillment, catalog quality, or payment reliability.",
    tags: ["Health", "Score", "Readiness", "Composite KPI"], component: MetricHealthCard, examples: metricHealthExamples,
    schema: "interface MetricHealthCardData { id?: string; title: string; score: number; maxScore?: number; status: string; summary?: string; factors: Array<{ id?: string; label: string; score: number; maxScore?: number; detail?: string; tone?: MetricTone }> }",
  }),
  createKpiDoc<MetricLeaderboardCardData>({
    id: "metric-leaderboard-card", name: "MetricLeaderboardCard", dataType: "MetricLeaderboardCardData",
    description: "Ranked list of top-performing channels, warehouses, suppliers, or products with relative bars and optional changes.",
    tags: ["Leaderboard", "Ranking", "Performance", "Top N"], component: MetricLeaderboardCard, examples: metricLeaderboardExamples,
    schema: "interface MetricLeaderboardCardData extends RegionFormat { id?: string; title: string; subtitle?: string; format?: MetricValueFormat; currency?: string; items: Array<{ id?: string; label: string; value: number; change?: number; detail?: string; color?: string }> }",
  }),
  createKpiDoc<MetricForecastCardData>({
    id: "metric-forecast-card", name: "MetricForecastCard", dataType: "MetricForecastCardData",
    description: "Actual-versus-projection card with a forecast range, confidence label, period context, and projected change.",
    tags: ["Forecast", "Projection", "Confidence", "Planning"], component: MetricForecastCard, examples: metricForecastExamples,
    schema: "interface MetricForecastCardData extends RegionFormat { id?: string; title: string; actualLabel: string; forecastLabel: string; actualValue: number; forecastValue: number; lowerBound: number; upperBound: number; format?: MetricValueFormat; currency?: string; confidenceLabel?: string; periodLabel?: string; detail?: string }",
  }),
  createKpiDoc<MetricAlertCardData>({
    id: "metric-alert-card", name: "MetricAlertCard", dataType: "MetricAlertCardData",
    description: "Threshold watchlist that groups on-track, warning, and critical operational metrics with current values and caller-defined limits.",
    tags: ["Threshold", "Alerts", "Exceptions", "Watchlist"], component: MetricAlertCard, examples: metricAlertExamples,
    schema: "interface MetricAlertCardData extends RegionFormat { id?: string; title: string; subtitle?: string; format?: MetricValueFormat; currency?: string; items: Array<{ id?: string; label: string; value: number; threshold: number; format?: MetricValueFormat; currency?: string; severity: 'success' | 'warning' | 'critical'; detail?: string }> }",
  }),
  createKpiDoc<MetricComparisonCardData>({
    id: "metric-comparison-card", name: "MetricComparisonCard", dataType: "MetricComparisonCardData",
    description: "Side-by-side period comparison with per-metric deltas, paired bars, and explicit higher-is-better or lower-is-better semantics.",
    tags: ["Comparison", "Period over period", "Variance", "Delta"], component: MetricComparisonCard, examples: metricComparisonExamples,
    schema: "interface MetricComparisonCardData extends RegionFormat { id?: string; title: string; currentPeriodLabel: string; previousPeriodLabel: string; items: Array<{ id?: string; label: string; currentValue: number; previousValue: number; format?: MetricValueFormat; currency?: string; direction?: 'higher-is-better' | 'lower-is-better' | 'neutral'; detail?: string }> }",
  }),
  createKpiDoc<MetricGaugeCardData>({
    id: "metric-gauge-card", name: "MetricGaugeCard", dataType: "MetricGaugeCardData",
    description: "Radial gauge for bounded metrics such as warehouse capacity, quality scores, quota attainment, or utilization thresholds.",
    tags: ["Gauge", "Utilization", "Capacity", "Threshold"], component: MetricGaugeCard, examples: metricGaugeExamples,
    schema: "interface MetricGaugeCardData extends RegionFormat { id?: string; title: string; value: number; min?: number; max: number; format?: MetricValueFormat; currency?: string; unitLabel?: string; status?: string; detail?: string; thresholds?: { warning?: number; critical?: number; direction?: 'higher-is-risky' | 'lower-is-risky' } }",
  }),
  createKpiDoc<MetricRetentionCardData>({
    id: "metric-retention-card", name: "MetricRetentionCard", dataType: "MetricRetentionCardData",
    description: "Cohort-retention matrix with period columns, shaded percentage cells, missing-period handling, and caller-supplied cohort labels.",
    tags: ["Retention", "Cohort", "Heatmap", "Lifecycle"], component: MetricRetentionCard, examples: metricRetentionExamples,
    schema: "interface MetricRetentionCardData { id?: string; title: string; subtitle?: string; periods: string[]; cohorts: Array<{ id?: string; label: string; values: Array<number | null> }>; detail?: string }",
  }),
  createKpiDoc<MetricWaterfallCardData>({
    id: "metric-waterfall-card", name: "MetricWaterfallCard", dataType: "MetricWaterfallCardData",
    description: "Contribution waterfall that traces positive and negative drivers from a starting amount to a final total.",
    tags: ["Waterfall", "Bridge", "Contribution", "Variance"], component: MetricWaterfallCard, examples: metricWaterfallExamples,
    schema: "interface MetricWaterfallCardData extends RegionFormat { id?: string; title: string; subtitle?: string; startLabel?: string; startValue: number; endLabel?: string; endValue?: number; format?: MetricValueFormat; currency?: string; steps: Array<{ id?: string; label: string; value: number; kind?: 'increase' | 'decrease' | 'total'; detail?: string }> }",
  }),
  createKpiDoc<MetricCalendarHeatmapCardData>({
    id: "metric-calendar-heatmap-card", name: "MetricCalendarHeatmapCard", dataType: "MetricCalendarHeatmapCardData",
    description: "Calendar-aligned daily activity heatmap for orders, service requests, incidents, and other time-based volume signals.",
    tags: ["Calendar", "Daily activity", "Heatmap", "Volume"], component: MetricCalendarHeatmapCard, examples: metricCalendarExamples,
    schema: "interface MetricCalendarHeatmapCardData { id?: string; title: string; subtitle?: string; days: Array<{ date: string; value: number; label?: string }>; color?: string; emptyColor?: string; detail?: string }",
  }),
  createKpiDoc<MetricDistributionCardData>({
    id: "metric-distribution-card", name: "MetricDistributionCard", dataType: "MetricDistributionCardData",
    description: "Histogram and percentile summary for delivery times, order values, processing durations, and other distributions.",
    tags: ["Distribution", "Histogram", "Percentile", "Median"], component: MetricDistributionCard, examples: metricDistributionExamples,
    schema: "interface MetricDistributionCardData extends RegionFormat { id?: string; title: string; subtitle?: string; buckets: Array<{ id?: string; label: string; value: number }>; format?: MetricValueFormat; currency?: string; median?: number; percentile90?: number; unitLabel?: string; detail?: string }",
  }),
  createKpiDoc<MetricSloCardData>({
    id: "metric-slo-card", name: "MetricSloCard", dataType: "MetricSloCardData",
    description: "Service-level objective status card with availability, objective attainment, remaining error budget, burn rate, and incidents.",
    tags: ["SLO", "SLI", "Reliability", "Error budget"], component: MetricSloCard, examples: metricSloExamples,
    schema: "interface MetricSloCardData extends RegionFormat { id?: string; title: string; serviceLabel: string; availability: number; objective: number; errorBudgetRemaining: number; burnRate: number; windowLabel: string; incidents?: number; detail?: string }",
  }),
  createKpiDoc<MetricAnomalyCardData>({
    id: "metric-anomaly-card", name: "MetricAnomalyCard", dataType: "MetricAnomalyCardData",
    description: "Time-series monitoring card that plots actual values against an expected range and marks observations outside the band.",
    tags: ["Anomaly", "Time series", "Expected range", "Monitoring"], component: MetricAnomalyCard, examples: metricAnomalyExamples,
    schema: "interface MetricAnomalyCardData extends RegionFormat { id?: string; title: string; subtitle?: string; points: Array<{ label: string; actual: number; expected: number; lowerBound: number; upperBound: number }>; format?: MetricValueFormat; currency?: string; anomalyCount?: number; detail?: string }",
  }),
  createKpiDoc<MetricScorecardData>({
    id: "metric-scorecard-card", name: "MetricScorecardCard", dataType: "MetricScorecardData",
    description: "Dense multi-row scorecard for operational reviews with caller-labeled value, target, and status columns.",
    tags: ["Scorecard", "Operations review", "Target tracking", "Table"], component: MetricScorecardCard, examples: metricScorecardExamples,
    schema: "interface MetricScorecardData extends RegionFormat { id?: string; title: string; subtitle?: string; columns?: { value?: string; target?: string; status?: string }; rows: Array<{ id?: string; label: string; value: number; target?: number; format?: MetricValueFormat; currency?: string; status?: MetricTone; detail?: string }> }",
  }),
];

export const metricsCategory: FeatureGroup = {
  id: "Metrics",
  name: "Metrics & KPIs",
  icon: "chart",
  badge: `${metricsComponents.length} Components · ${metricCardCount} Base Examples`,
  description: "Operational KPI tiles, targets, period comparisons, distributions, cohort retention, conversion, reliability, forecasts, anomaly monitoring, and scorecards.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "metrics",
    "opscards-metrics",
    "Metrics & KPIs provides reusable operational measures, targets, period comparisons, distributions, scorecards, and alerts. Connect AI to the metrics catalog only (--scope metrics) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: metricsComponents,
};
