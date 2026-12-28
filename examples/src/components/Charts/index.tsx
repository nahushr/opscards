import type { ComponentDoc, FeatureGroup } from "../../types";
import { makeMcpGuide } from "../mcpGuides";
import {
  OpsAreaChartCard,
  OpsBarChartCard,
  OpsBoxPlotChartCard,
  OpsBubbleChartCard,
  OpsBulletChartCard,
  OpsCalendarHeatmapChartCard,
  OpsCandlestickChartCard,
  OpsComboChartCard,
  OpsDivergingBarChartCard,
  OpsDonutChartCard,
  OpsFunnelChartCard,
  OpsGaugeChartCard,
  OpsHeatmapChartCard,
  OpsHistogramChartCard,
  OpsHorizontalBarChartCard,
  OpsLineChartCard,
  OpsPieChartCard,
  OpsRangeChartCard,
  OpsRadarChartCard,
  OpsSankeyChartCard,
  OpsScatterChartCard,
  OpsSparklineChartCard,
  OpsStackedBarChartCard,
  OpsTimelineChartCard,
  OpsTreemapChartCard,
  OpsWaterfallChartCard,
} from "@simplishelf/opscards";
import type {
  OpsBoxPlotChartData,
  OpsBubbleChartData,
  OpsBulletChartData,
  OpsCalendarHeatmapChartData,
  OpsCandlestickChartData,
  OpsComboChartData,
  OpsDivergingBarChartData,
  OpsFunnelChartData,
  OpsHeatmapChartData,
  OpsHistogramChartData,
  OpsRangeChartData,
  OpsSankeyChartData,
  OpsTimelineChartData,
  OpsTreemapChartData,
  OpsWaterfallChartData,
} from "@simplishelf/opscards";
import {
  categoryRevenueData,
  channelOrdersData,
  categoryTreemapData,
  discountSellThroughData,
  dailyActivityCalendarData,
  deliveryBoxPlotData,
  demandRangeData,
  fulfillmentVolumeData,
  fulfillmentStagesData,
  fulfillmentSankeyData,
  acquisitionFunnelData,
  inventoryBubbleData,
  launchTimelineData,
  marketCandlestickData,
  netSalesWaterfallData,
  netVarianceData,
  netSalesSparklineData,
  orderValueHistogramData,
  openOrdersSparklineData,
  orderStatusData,
  salesAndSlaComboData,
  salesChannelShareData,
  salesTrendData,
  shippingSlaData,
  warehouseBulletData,
  warehouseHeatmapData,
  warehousePerformanceData,
} from "./data";
import {
  buildChartExampleCode,
  cartesianChartSchema,
  donutChartSchema,
  gaugeChartSchema,
  pieChartSchema,
  radarChartSchema,
  scatterChartSchema,
  sparklineChartSchema,
} from "./utils";

type NewChartData =
  | OpsBoxPlotChartData | OpsBubbleChartData | OpsBulletChartData | OpsCalendarHeatmapChartData
  | OpsCandlestickChartData | OpsComboChartData | OpsDivergingBarChartData | OpsFunnelChartData
  | OpsHeatmapChartData | OpsHistogramChartData | OpsRangeChartData | OpsSankeyChartData
  | OpsTimelineChartData | OpsTreemapChartData | OpsWaterfallChartData;

interface NewChartDocConfig<T extends NewChartData> {
  id: string;
  name: string;
  description: string;
  tags: string[];
  dataType: string;
  data: T;
  schema: ComponentDoc["dataSchema"];
  maxWidth?: string;
  render: (data: T) => JSX.Element;
}

function createNewChartDoc<T extends NewChartData>(config: NewChartDocConfig<T>): ComponentDoc {
  return {
    id: config.id,
    name: config.name,
    category: "Charts",
    description: config.description,
    tags: config.tags,
    props: [{ name: "data", type: config.dataType, required: true, description: "Complete prop-driven chart configuration and dataset." }, ...sharedProps],
    dataSchema: config.schema,
    dataPreview: config.data,
    code: buildChartExampleCode(config.name, config.dataType as Parameters<typeof buildChartExampleCode>[1], "chartData", config.data),
    render: () => <div style={{ width: "100%", maxWidth: config.maxWidth ?? "760px" }}>{config.render(config.data)}</div>,
  };
}

const sharedProps = [
  { name: "onClick", type: "(data) => void", required: false, description: "Called when the chart card is clicked." },
  { name: "onHover", type: "(data) => void", required: false, description: "Called when the pointer enters the chart card." },
  { name: "className", type: "string", required: false, description: "Optional CSS class for layout or app styling." },
  { name: "style", type: "CSSProperties", required: false, description: "Optional inline sizing or positioning styles." },
];

const chartDocs: ComponentDoc[] = [
  {
    id: "ops-line-chart-card",
    name: "OpsLineChartCard",
    category: "Charts",
    description: "Responsive line chart card for comparing operational trends over time, with multiple series and locale-aware values.",
    tags: ["Line Chart", "Trend", "Revenue", "Analytics"],
    props: [
      { name: "data", type: "OpsCartesianChartData", required: true, description: "Chart title, categories, series, and optional value formatting." },
      ...sharedProps,
    ],
    dataSchema: cartesianChartSchema,
    dataPreview: salesTrendData,
    code: buildChartExampleCode("OpsLineChartCard", "OpsCartesianChartData", "salesTrend", salesTrendData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsLineChartCard data={salesTrendData} />
      </div>
    ),
  },
  {
    id: "ops-area-chart-card",
    name: "OpsAreaChartCard",
    category: "Charts",
    description: "Area chart card for showing order volume over time, including stacked series for packed and awaiting-carrier work.",
    tags: ["Area Chart", "Fulfillment", "Stacked Series"],
    props: [
      { name: "data", type: "OpsCartesianChartData", required: true, description: "Chart title, categories, series, and optional value formatting." },
      ...sharedProps,
    ],
    dataSchema: cartesianChartSchema,
    dataPreview: fulfillmentVolumeData,
    code: buildChartExampleCode("OpsAreaChartCard", "OpsCartesianChartData", "fulfillmentVolume", fulfillmentVolumeData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsAreaChartCard data={fulfillmentVolumeData} />
      </div>
    ),
  },
  {
    id: "ops-bar-chart-card",
    name: "OpsBarChartCard",
    category: "Charts",
    description: "Grouped bar chart card for comparing order volume across storefront, marketplace, and wholesale channels.",
    tags: ["Bar Chart", "Comparison", "Channels"],
    props: [
      { name: "data", type: "OpsCartesianChartData", required: true, description: "Chart title, categories, series, and optional value formatting." },
      ...sharedProps,
    ],
    dataSchema: cartesianChartSchema,
    dataPreview: channelOrdersData,
    code: buildChartExampleCode("OpsBarChartCard", "OpsCartesianChartData", "channelOrders", channelOrdersData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsBarChartCard data={channelOrdersData} />
      </div>
    ),
  },
  {
    id: "ops-donut-chart-card",
    name: "OpsDonutChartCard",
    category: "Charts",
    description: "Donut chart card for showing a status or category mix with a centered total and responsive legend.",
    tags: ["Donut Chart", "Status Mix", "Breakdown"],
    props: [
      { name: "data", type: "OpsDonutChartData", required: true, description: "Chart title, labeled segments, and optional center summary." },
      ...sharedProps,
    ],
    dataSchema: donutChartSchema,
    dataPreview: orderStatusData,
    code: buildChartExampleCode("OpsDonutChartCard", "OpsDonutChartData", "orderStatus", orderStatusData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsDonutChartCard data={orderStatusData} />
      </div>
    ),
  },
  {
    id: "ops-stacked-bar-chart-card",
    name: "OpsStackedBarChartCard",
    category: "Charts",
    description: "Stacked bars show how operational stages contribute to each category's total workload.",
    tags: ["Stacked Bar", "Fulfillment", "Workload Mix", "Comparison"],
    props: [
      { name: "data", type: "OpsCartesianChartData", required: true, description: "Categories and series. Explicit stack keys are respected; ungrouped series share a default stack." },
      ...sharedProps,
    ],
    dataSchema: cartesianChartSchema,
    dataPreview: fulfillmentStagesData,
    code: buildChartExampleCode("OpsStackedBarChartCard", "OpsCartesianChartData", "fulfillmentStages", fulfillmentStagesData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsStackedBarChartCard data={fulfillmentStagesData} />
      </div>
    ),
  },
  {
    id: "ops-horizontal-bar-chart-card",
    name: "OpsHorizontalBarChartCard",
    category: "Charts",
    description: "Horizontal ranked bars provide room for long category names and make relative performance easy to scan.",
    tags: ["Horizontal Bar", "Ranking", "Revenue", "Comparison"],
    props: [
      { name: "data", type: "OpsCartesianChartData", required: true, description: "Categories and one or more comparable value series." },
      ...sharedProps,
    ],
    dataSchema: cartesianChartSchema,
    dataPreview: categoryRevenueData,
    code: buildChartExampleCode("OpsHorizontalBarChartCard", "OpsCartesianChartData", "categoryRevenue", categoryRevenueData),
    render: () => (
      <div style={{ width: "100%", marginRight: "auto" }}>
        <OpsHorizontalBarChartCard data={categoryRevenueData} />
      </div>
    ),
  },
  {
    id: "ops-pie-chart-card",
    name: "OpsPieChartCard",
    category: "Charts",
    description: "A proportional breakdown for comparing channel, payment, inventory, or order composition at a glance.",
    tags: ["Pie Chart", "Composition", "Revenue", "Breakdown"],
    props: [
      { name: "data", type: "OpsPieChartData", required: true, description: "Named non-negative segments, optional colors, and regional number formatting." },
      ...sharedProps,
    ],
    dataSchema: pieChartSchema,
    dataPreview: salesChannelShareData,
    code: buildChartExampleCode("OpsPieChartCard", "OpsPieChartData", "salesChannelShare", salesChannelShareData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsPieChartCard data={salesChannelShareData} />
      </div>
    ),
  },
  {
    id: "ops-scatter-chart-card",
    name: "OpsScatterChartCard",
    category: "Charts",
    description: "Scatter plot for finding relationships, clusters, and outliers across two operational measures.",
    tags: ["Scatter Plot", "Correlation", "Promotions", "Inventory"],
    props: [
      { name: "data", type: "OpsScatterChartData", required: true, description: "Named x/y point series, axis labels, and independent axis formats." },
      ...sharedProps,
    ],
    dataSchema: scatterChartSchema,
    dataPreview: discountSellThroughData,
    code: buildChartExampleCode("OpsScatterChartCard", "OpsScatterChartData", "discountSellThrough", discountSellThroughData),
    render: () => (
      <div style={{ maxWidth: "760px" }}>
        <OpsScatterChartCard data={discountSellThroughData} />
      </div>
    ),
  },
  {
    id: "ops-radar-chart-card",
    name: "OpsRadarChartCard",
    category: "Charts",
    description: "Radar chart for comparing teams, locations, or service profiles across a shared set of metrics.",
    tags: ["Radar Chart", "Performance", "Service Levels", "Comparison"],
    props: [
      { name: "data", type: "OpsRadarChartData", required: true, description: "Three or more metrics and named series with one value per metric." },
      ...sharedProps,
    ],
    dataSchema: radarChartSchema,
    dataPreview: warehousePerformanceData,
    code: buildChartExampleCode("OpsRadarChartCard", "OpsRadarChartData", "warehousePerformance", warehousePerformanceData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsRadarChartCard data={warehousePerformanceData} />
      </div>
    ),
  },
  {
    id: "ops-gauge-chart-card",
    name: "OpsGaugeChartCard",
    category: "Charts",
    description: "Gauge for a single bounded measure such as service-level attainment, utilization, or target progress.",
    tags: ["Gauge", "KPI", "SLA", "Target"],
    props: [
      { name: "data", type: "OpsGaugeChartData", required: true, description: "Current value, optional scale bounds, regional value format, and accent color." },
      ...sharedProps,
    ],
    dataSchema: gaugeChartSchema,
    dataPreview: shippingSlaData,
    code: buildChartExampleCode("OpsGaugeChartCard", "OpsGaugeChartData", "shippingSla", shippingSlaData),
    render: () => (
      <div style={{ maxWidth: "460px" }}>
        <OpsGaugeChartCard data={shippingSlaData} />
      </div>
    ),
  },
  {
    id: "ops-sparkline-chart-card",
    name: "OpsSparklineChartCard",
    category: "Charts",
    description: "Compact line or bar trend card with current value, change from the previous point, and hover values.",
    tags: ["Sparkline", "Trend", "Compact KPI", "Dashboard"],
    props: [
      { name: "data", type: "OpsSparklineChartData", required: true, description: "Ordered values, regional value format, and optional line/bar display settings." },
      ...sharedProps,
    ],
    dataSchema: sparklineChartSchema,
    dataPreview: { netSales: netSalesSparklineData, openOrders: openOrdersSparklineData },
    code: `import { OpsSparklineChartCard, type OpsSparklineChartData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

// See the "Data" tab for the full prop-driven OpsSparklineChartData payloads.
export default function OpsSparklineChartCardExample({
  netSales,
  openOrders,
}: {
  netSales: OpsSparklineChartData;
  openOrders: OpsSparklineChartData;
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
      <OpsSparklineChartCard data={netSales} />
      <OpsSparklineChartCard data={openOrders} />
    </div>
  );
}`,
    render: () => (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
        <OpsSparklineChartCard data={netSalesSparklineData} />
        <OpsSparklineChartCard data={openOrdersSparklineData} />
      </div>
    ),
  },
];

const commonExtendedFields = [
  { name: "title", type: "string", required: true, description: "Chart heading." },
  { name: "subtitle", type: "string", required: false, description: "Supporting context displayed under the heading." },
  { name: "labels", type: "OpsChartLabels", required: true, description: "Accessible chart and empty-state copy." },
];

function makeExtendedChartSchema(name: string, shape: string, fields: Array<{ name: string; type: string; required: boolean; description: string }>): NonNullable<ComponentDoc["dataSchema"]> {
  return {
    name,
    description: `Prop-driven ${name.replace(/^Ops|ChartData$/g, "")} dataset and presentation options.`,
    typescriptInterface: `export interface ${name} {\n  id?: string;\n  title: string;\n  subtitle?: string;\n  labels: OpsChartLabels;\n${shape}\n}`,
    fields: [...commonExtendedFields, ...fields],
  };
}

const extendedChartDocs: ComponentDoc[] = [
  createNewChartDoc<OpsHistogramChartData>({
    id: "ops-histogram-chart-card", name: "OpsHistogramChartCard", dataType: "OpsHistogramChartData", data: orderValueHistogramData,
    description: "Frequency histogram for value ranges such as order totals, delivery durations, and response times.", tags: ["Histogram", "Distribution", "Frequency"],
    schema: makeExtendedChartSchema("OpsHistogramChartData", "bins: Array<{ label: string; value: number; color?: string }>;\n  valueFormat?: 'number' | 'currency' | 'percent';\n  currency?: string;\n  height?: number;", [
      { name: "bins", type: "Array<{ label, value, color? }>", required: true, description: "Ordered numeric buckets and optional per-bin colors." },
      { name: "valueFormat / currency / height", type: "string / number", required: false, description: "Value formatting and chart height." },
    ]), render: (data) => <OpsHistogramChartCard data={data} />,
  }),
  createNewChartDoc<OpsBoxPlotChartData>({
    id: "ops-box-plot-chart-card", name: "OpsBoxPlotChartCard", dataType: "OpsBoxPlotChartData", data: deliveryBoxPlotData,
    description: "Five-number summary plot for comparing medians, interquartile ranges, whiskers, and outliers.", tags: ["Box Plot", "Quartiles", "Statistics"],
    schema: makeExtendedChartSchema("OpsBoxPlotChartData", "categories: Array<{ label: string; color?: string; summary: { min: number; firstQuartile: number; median: number; thirdQuartile: number; max: number; outliers?: number[] } }>;\n  valueFormat?: 'number' | 'currency' | 'percent';", [
      { name: "categories", type: "Array<{ label, summary, color? }>", required: true, description: "One five-number summary and optional outlier list per category." },
      { name: "valueFormat / currency", type: "string", required: false, description: "Formatting for the numeric scale." },
    ]), render: (data) => <OpsBoxPlotChartCard data={data} />,
  }),
  createNewChartDoc<OpsWaterfallChartData>({
    id: "ops-waterfall-chart-card", name: "OpsWaterfallChartCard", dataType: "OpsWaterfallChartData", data: netSalesWaterfallData,
    description: "Contribution bridge that explains how positive and negative movements lead from a starting to ending total.", tags: ["Waterfall", "Variance", "Contribution"],
    schema: makeExtendedChartSchema("OpsWaterfallChartData", "startLabel: string;\n  startValue: number;\n  steps: Array<{ label: string; value: number; color?: string }>;\n  endLabel: string;\n  endValue?: number;\n  valueFormat?: 'number' | 'currency' | 'percent';", [
      { name: "startLabel / startValue", type: "string / number", required: true, description: "Beginning total and its label." },
      { name: "steps", type: "Array<{ label, value, color? }>", required: true, description: "Ordered positive and negative contributions." },
      { name: "endLabel / endValue", type: "string / number", required: true, description: "Ending total label and optional explicit total." },
    ]), render: (data) => <OpsWaterfallChartCard data={data} />,
  }),
  createNewChartDoc<OpsFunnelChartData>({
    id: "ops-funnel-chart-card", name: "OpsFunnelChartCard", dataType: "OpsFunnelChartData", data: acquisitionFunnelData,
    description: "Sequential conversion stages with volume, step retention, and contextual details.", tags: ["Funnel", "Conversion", "Pipeline"],
    schema: makeExtendedChartSchema("OpsFunnelChartData", "stages: Array<{ label: string; value: number; detail?: string; color?: string }>;\n  valueFormat?: 'number' | 'currency' | 'percent';", [
      { name: "stages", type: "Array<{ label, value, detail?, color? }>", required: true, description: "Ordered funnel values and optional stage context." },
      { name: "valueFormat", type: "'number' | 'currency' | 'percent'", required: false, description: "Formatting for stage volume." },
    ]), render: (data) => <OpsFunnelChartCard data={data} />,
  }),
  createNewChartDoc<OpsTreemapChartData>({
    id: "ops-treemap-chart-card", name: "OpsTreemapChartCard", dataType: "OpsTreemapChartData", data: categoryTreemapData,
    description: "Area-weighted mosaic for comparing many categories and optional group labels.", tags: ["Treemap", "Hierarchy", "Share"],
    schema: makeExtendedChartSchema("OpsTreemapChartData", "items: Array<{ id?: string; label: string; value: number; group?: string; color?: string }>;\n  valueFormat?: 'number' | 'currency' | 'percent';", [
      { name: "items", type: "Array<{ label, value, group?, color? }>", required: true, description: "Positive values determine each tile's relative area." },
      { name: "valueFormat / currency", type: "string", required: false, description: "Formatting for tile values." },
    ]), render: (data) => <OpsTreemapChartCard data={data} />,
  }),
  createNewChartDoc<OpsHeatmapChartData>({
    id: "ops-heatmap-chart-card", name: "OpsHeatmapChartCard", dataType: "OpsHeatmapChartData", data: warehouseHeatmapData,
    description: "Two-dimensional value matrix with intensity shading for performance, staffing, and operational comparisons.", tags: ["Heatmap", "Matrix", "Performance"],
    schema: makeExtendedChartSchema("OpsHeatmapChartData", "columns: string[];\n  rows: Array<{ label: string; values: Array<number | null> }>;\n  min?: number;\n  max?: number;\n  valueFormat?: 'number' | 'currency' | 'percent';", [
      { name: "columns / rows", type: "string[] / OpsHeatmapRow[]", required: true, description: "Column headings and row-aligned numeric values." },
      { name: "min / max", type: "number", required: false, description: "Optional endpoints for the heat scale." },
    ]), render: (data) => <OpsHeatmapChartCard data={data} />,
  }),
  createNewChartDoc<OpsCalendarHeatmapChartData>({
    id: "ops-calendar-heatmap-chart-card", name: "OpsCalendarHeatmapChartCard", dataType: "OpsCalendarHeatmapChartData", data: dailyActivityCalendarData,
    description: "Calendar-aligned daily intensity chart for activity volume, incidents, and usage patterns.", tags: ["Calendar Heatmap", "Activity", "Daily"],
    schema: makeExtendedChartSchema("OpsCalendarHeatmapChartData", "days: Array<{ date: string; value: number }>;\n  weekStartsOn?: 0 | 1;\n  valueFormat?: 'number' | 'currency' | 'percent';", [
      { name: "days", type: "Array<{ date, value }>", required: true, description: "ISO dates and daily numeric values." },
      { name: "weekStartsOn", type: "0 | 1", required: false, description: "Start the week on Sunday or Monday." },
    ]), render: (data) => <OpsCalendarHeatmapChartCard data={data} />,
  }),
  createNewChartDoc<OpsCandlestickChartData>({
    id: "ops-candlestick-chart-card", name: "OpsCandlestickChartCard", dataType: "OpsCandlestickChartData", data: marketCandlestickData,
    description: "Financial OHLC candles show open, high, low, and close values for each period.", tags: ["Candlestick", "OHLC", "Financial"],
    schema: makeExtendedChartSchema("OpsCandlestickChartData", "points: Array<{ label: string; open: number; high: number; low: number; close: number }>;\n  valueFormat?: 'number' | 'currency' | 'percent';", [
      { name: "points", type: "OpsCandlestickPoint[]", required: true, description: "Ordered OHLC values by period." },
      { name: "valueFormat / currency", type: "string", required: false, description: "Formatting for candle values." },
    ]), render: (data) => <OpsCandlestickChartCard data={data} />,
  }),
  createNewChartDoc<OpsBulletChartData>({
    id: "ops-bullet-chart-card", name: "OpsBulletChartCard", dataType: "OpsBulletChartData", data: warehouseBulletData,
    description: "Compact actual-versus-target chart with qualitative performance bands.", tags: ["Bullet Chart", "Target", "Service Level"],
    schema: makeExtendedChartSchema("OpsBulletChartData", "items: Array<{ label: string; value: number; target: number; ranges: Array<{ from: number; to: number; color?: string; label?: string }>; detail?: string }>;\n  max?: number;\n  valueFormat?: 'number' | 'currency' | 'percent';", [
      { name: "items", type: "OpsBulletItem[]", required: true, description: "Actual values, targets, and qualitative scale bands." },
      { name: "max", type: "number", required: false, description: "Scale maximum, inferred from values when omitted." },
    ]), render: (data) => <OpsBulletChartCard data={data} />,
  }),
  createNewChartDoc<OpsTimelineChartData>({
    id: "ops-timeline-chart-card", name: "OpsTimelineChartCard", dataType: "OpsTimelineChartData", data: launchTimelineData,
    description: "Lane-based schedule for initiatives, rollout phases, maintenance, and overlapping operational work.", tags: ["Timeline", "Gantt", "Schedule"],
    schema: makeExtendedChartSchema("OpsTimelineChartData", "startLabel: string;\n  endLabel: string;\n  lanes: Array<{ label: string; items: Array<{ label: string; start: number; end: number; color?: string }> }> ;", [
      { name: "startLabel / endLabel", type: "string", required: true, description: "Visible endpoints of the timeline." },
      { name: "lanes", type: "OpsTimelineLane[]", required: true, description: "Named lanes with normalized 0–100 start and end positions." },
    ]), render: (data) => <OpsTimelineChartCard data={data} />,
  }),
  createNewChartDoc<OpsSankeyChartData>({
    id: "ops-sankey-chart-card", name: "OpsSankeyChartCard", dataType: "OpsSankeyChartData", data: fulfillmentSankeyData,
    description: "Directed flow diagram with node stages and value-weighted links for process and resource movement.", tags: ["Sankey", "Flow", "Process"],
    schema: makeExtendedChartSchema("OpsSankeyChartData", "nodes: Array<{ id: string; label: string; stage: number; color?: string }>;\n  links: Array<{ source: string; target: string; value: number; color?: string }>;\n  valueFormat?: 'number' | 'currency' | 'percent';", [
      { name: "nodes", type: "OpsSankeyNode[]", required: true, description: "Unique nodes arranged by ascending stage." },
      { name: "links", type: "OpsSankeyLink[]", required: true, description: "Source, target, and positive flow value." },
    ]), render: (data) => <OpsSankeyChartCard data={data} />,
  }),
  createNewChartDoc<OpsBubbleChartData>({
    id: "ops-bubble-chart-card", name: "OpsBubbleChartCard", dataType: "OpsBubbleChartData", data: inventoryBubbleData,
    description: "Three-variable plot with numeric x/y positions and bubble area encoding a third measure.", tags: ["Bubble Chart", "Correlation", "Three Variables"],
    schema: makeExtendedChartSchema("OpsBubbleChartData", "xAxisLabel: string;\n  yAxisLabel: string;\n  sizeLabel?: string;\n  points: Array<{ id?: string; label: string; x: number; y: number; size: number; color?: string }>;\n  xValueFormat?: 'number' | 'currency' | 'percent';\n  yValueFormat?: 'number' | 'currency' | 'percent';", [
      { name: "xAxisLabel / yAxisLabel", type: "string", required: true, description: "Labels for the numeric axes." },
      { name: "points", type: "OpsBubblePoint[]", required: true, description: "Points with x, y, size, label, and optional color." },
      { name: "sizeLabel", type: "string", required: false, description: "Name of the bubble-size measure." },
    ]), render: (data) => <OpsBubbleChartCard data={data} />,
  }),
  createNewChartDoc<OpsComboChartData>({
    id: "ops-combo-chart-card", name: "OpsComboChartCard", dataType: "OpsComboChartData", data: salesAndSlaComboData,
    description: "Combined bar and line chart with independent series scales for volume and rate comparisons.", tags: ["Combo Chart", "Bar and Line", "Mixed Series", "Dual Axis"],
    schema: makeExtendedChartSchema("OpsComboChartData", "categories: string[];\n  bars: Array<{ id?: string; label: string; values: number[]; color?: string; valueFormat?: 'number' | 'currency' | 'percent' }>;\n  lines: Array<{ id?: string; label: string; values: number[]; color?: string; valueFormat?: 'number' | 'currency' | 'percent' }>;\n  lineAxis?: { min?: number; max?: number; label?: string };\n  valueFormat?: 'number' | 'currency' | 'percent';", [
      { name: "categories", type: "string[]", required: true, description: "Shared ordered x-axis categories." },
      { name: "bars / lines", type: "OpsComboSeries[]", required: true, description: "Separate bar and line series aligned to categories." },
      { name: "lineAxis", type: "{ min?, max?, label? }", required: false, description: "Independent numeric scale for line series, with optional endpoints and axis title." },
    ]), render: (data) => <OpsComboChartCard data={data} />,
  }),
  createNewChartDoc<OpsDivergingBarChartData>({
    id: "ops-diverging-bar-chart-card", name: "OpsDivergingBarChartCard", dataType: "OpsDivergingBarChartData", data: netVarianceData,
    description: "Horizontal bars diverge from a shared zero baseline to show positive and negative variance.", tags: ["Diverging Bar", "Variance", "Positive and Negative"],
    schema: makeExtendedChartSchema("OpsDivergingBarChartData", "items: Array<{ label: string; value: number; color?: string; detail?: string }>;\n  valueFormat?: 'number' | 'currency' | 'percent';", [
      { name: "items", type: "OpsDivergingBarItem[]", required: true, description: "Signed values around the zero baseline." },
      { name: "valueFormat / currency", type: "string", required: false, description: "Formatting for positive and negative values." },
    ]), render: (data) => <OpsDivergingBarChartCard data={data} />,
  }),
  createNewChartDoc<OpsRangeChartData>({
    id: "ops-range-chart-card", name: "OpsRangeChartCard", dataType: "OpsRangeChartData", data: demandRangeData,
    description: "Interval chart for minimum/maximum ranges, confidence bands, and an optional observed point.", tags: ["Range Chart", "Interval", "Confidence Band"],
    schema: makeExtendedChartSchema("OpsRangeChartData", "points: Array<{ label: string; low: number; high: number; value?: number; color?: string }>;\n  valueFormat?: 'number' | 'currency' | 'percent';", [
      { name: "points", type: "OpsRangePoint[]", required: true, description: "Range endpoints and optional actual value per category." },
      { name: "valueFormat / currency", type: "string", required: false, description: "Formatting for range and actual values." },
    ]), render: (data) => <OpsRangeChartCard data={data} />,
  }),
];

export const chartsCategory: FeatureGroup = {
  id: "Charts",
  name: "Charts & Graphs",
  icon: "charts",
  badge: `${chartDocs.length + extendedChartDocs.length} Components`,
  description: "A broad prop-driven chart library covering trends, comparisons, distributions, financials, targets, process flows, timelines, and operational heatmaps.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "charts",
    "opscards-charts",
    "Charts & Graphs provides reusable trends, category comparisons, status mixes, distributions, ranges, flows, timelines, and heatmaps. Connect AI to chart metadata only (--scope charts) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: [...chartDocs, ...extendedChartDocs],
};
