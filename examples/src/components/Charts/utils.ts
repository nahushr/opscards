import type {
  OpsBoxPlotChartData,
  OpsBubbleChartData,
  OpsBulletChartData,
  OpsCalendarHeatmapChartData,
  OpsCandlestickChartData,
  OpsCartesianChartData,
  OpsComboChartData,
  OpsDivergingBarChartData,
  OpsDonutChartData,
  OpsFunnelChartData,
  OpsGaugeChartData,
  OpsHeatmapChartData,
  OpsHistogramChartData,
  OpsPieChartData,
  OpsRangeChartData,
  OpsRadarChartData,
  OpsSankeyChartData,
  OpsScatterChartData,
  OpsSparklineChartData,
  OpsTimelineChartData,
  OpsTreemapChartData,
  OpsWaterfallChartData,
} from "@simplishelf/opscards";

type ChartExampleData =
  | OpsCartesianChartData
  | OpsBoxPlotChartData
  | OpsBubbleChartData
  | OpsBulletChartData
  | OpsCalendarHeatmapChartData
  | OpsCandlestickChartData
  | OpsComboChartData
  | OpsDivergingBarChartData
  | OpsDonutChartData
  | OpsFunnelChartData
  | OpsGaugeChartData
  | OpsHeatmapChartData
  | OpsHistogramChartData
  | OpsPieChartData
  | OpsRangeChartData
  | OpsRadarChartData
  | OpsSankeyChartData
  | OpsScatterChartData
  | OpsSparklineChartData
  | OpsTimelineChartData
  | OpsTreemapChartData
  | OpsWaterfallChartData;
type ChartExampleType =
  | "OpsCartesianChartData"
  | "OpsBoxPlotChartData"
  | "OpsBubbleChartData"
  | "OpsBulletChartData"
  | "OpsCalendarHeatmapChartData"
  | "OpsCandlestickChartData"
  | "OpsComboChartData"
  | "OpsDivergingBarChartData"
  | "OpsDonutChartData"
  | "OpsFunnelChartData"
  | "OpsGaugeChartData"
  | "OpsHeatmapChartData"
  | "OpsHistogramChartData"
  | "OpsPieChartData"
  | "OpsRangeChartData"
  | "OpsRadarChartData"
  | "OpsSankeyChartData"
  | "OpsScatterChartData"
  | "OpsSparklineChartData"
  | "OpsTimelineChartData"
  | "OpsTreemapChartData"
  | "OpsWaterfallChartData";

const chartLabelsInterface = `export interface OpsChartLabels {
  chartAriaTemplate: string;
  emptyStateTitle: string;
  emptyStateDescription: string;
  trendAriaTemplate: string;
  trendComparisonTemplate: string;
  breakdownAriaTemplate: string;
  medianTemplate?: string;
  outlierTemplate?: string;
  targetTemplate?: string;
  funnelRetentionTemplate?: string;
  missingValueLabel?: string;
  calendarLessLabel?: string;
  calendarMoreLabel?: string;
  calendarDayCountTemplate?: string;
  rangeObservedTemplate?: string;
}`;

const chartLabelsFields = [
  { name: "labels.chartAriaTemplate", type: "string", required: true, description: "Accessible chart name template supporting {title}." },
  { name: "labels.emptyStateTitle", type: "string", required: true, description: "Empty chart heading." },
  { name: "labels.emptyStateDescription", type: "string", required: true, description: "Empty chart guidance." },
  { name: "labels.trendAriaTemplate", type: "string", required: true, description: "Sparkline accessible name template supporting {title}." },
  { name: "labels.trendComparisonTemplate", type: "string", required: true, description: "Sparkline change caption template supporting {change}." },
  { name: "labels.breakdownAriaTemplate", type: "string", required: true, description: "Legend accessible name template supporting {title}." },
  { name: "labels.medianTemplate / outlierTemplate / targetTemplate", type: "string", required: false, description: "Optional statistical and target annotations supporting {value}." },
  { name: "labels.funnelRetentionTemplate", type: "string", required: false, description: "Funnel stage retention annotation supporting {percent}." },
  { name: "labels.missingValueLabel", type: "string", required: false, description: "Accessible description for a missing heatmap value." },
  { name: "labels.calendarLessLabel / calendarMoreLabel", type: "string", required: false, description: "Intensity scale endpoints for activity calendars." },
  { name: "labels.calendarDayCountTemplate", type: "string", required: false, description: "Activity-calendar day count supporting {count}." },
  { name: "labels.rangeObservedTemplate", type: "string", required: false, description: "Observed point annotation supporting {value}." },
];

export function buildChartExampleCode(
  componentName: string,
  dataType: ChartExampleType,
  variableName: string,
  _data: ChartExampleData,
): string {
  return `import { ${componentName}, type ${dataType} } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

// See the "Data" tab for the full prop-driven ${dataType} payload.
export default function ${componentName}Example({
  ${variableName},
}: {
  ${variableName}: ${dataType};
}) {
  return <${componentName} data={${variableName}} />;
}`;
}

export const cartesianChartSchema = {
  name: "OpsCartesianChartData",
  description: "Data for line, area, or bar charts with category labels, multiple series, and optional regional number formatting.",
  typescriptInterface: `${chartLabelsInterface}

export interface OpsCartesianChartData {
  id?: string;
  title: string;
  subtitle?: string;
  labels: OpsChartLabels;
  categories: string[];
  series: Array<{ id?: string; label: string; data: Array<number | null>; color?: string; stack?: string }>;
  valueFormat?: "number" | "currency" | "percent";
  currency?: string;
  locale?: string;
  height?: number;
  showLegend?: boolean;
}`,
  fields: [
    { name: "title", type: "string", required: true, description: "Chart heading." },
    { name: "subtitle", type: "string", required: false, description: "Supporting description shown below the heading." },
    { name: "labels", type: "OpsChartLabels", required: true, description: "All chart wrapper, empty-state, trend, and breakdown copy." },
    ...chartLabelsFields,
    { name: "categories", type: "string[]", required: true, description: "Labels for the horizontal chart axis." },
    { name: "series", type: "OpsChartSeries[]", required: true, description: "One or more named value series, aligned with categories." },
    { name: "valueFormat", type: "'number' | 'currency' | 'percent'", required: false, description: "Formatting applied to chart values and tooltips." },
    { name: "currency / locale", type: "string", required: false, description: "Currency code and locale for regional number formatting." },
    { name: "height", type: "number", required: false, default: "280", description: "Chart height in pixels." },
    { name: "showLegend", type: "boolean", required: false, description: "Show a legend when multiple series are present." },
  ],
};

export const donutChartSchema = {
  name: "OpsDonutChartData",
  description: "Data for a responsive donut chart with labeled segments and an optional center summary.",
  typescriptInterface: `${chartLabelsInterface}

export interface OpsDonutChartData {
  id?: string;
  title: string;
  subtitle?: string;
  labels: OpsChartLabels;
  segments: Array<{ id?: string; label: string; value: number; color?: string }>;
  valueFormat?: "number" | "currency" | "percent";
  currency?: string;
  locale?: string;
  height?: number;
  innerRadius?: number;
  centerValue?: string;
  centerLabel?: string;
}`,
  fields: [
    { name: "title", type: "string", required: true, description: "Chart heading." },
    { name: "subtitle", type: "string", required: false, description: "Supporting description shown below the heading." },
    { name: "labels", type: "OpsChartLabels", required: true, description: "All chart wrapper, empty-state, trend, and breakdown copy." },
    ...chartLabelsFields,
    { name: "segments", type: "OpsDonutChartSegment[]", required: true, description: "Named, non-negative slices and their values." },
    { name: "valueFormat", type: "'number' | 'currency' | 'percent'", required: false, description: "Formatting applied to the segment values." },
    { name: "currency / locale", type: "string", required: false, description: "Currency code and locale for regional number formatting." },
    { name: "centerValue / centerLabel", type: "string", required: false, description: "Optional summary displayed inside the donut." },
    { name: "height / innerRadius", type: "number", required: false, description: "Chart height and donut hole size in pixels." },
  ],
};

export const pieChartSchema = {
  name: "OpsPieChartData",
  description: "Data for a pie chart with named segments and optional regional number formatting.",
  typescriptInterface: `${chartLabelsInterface}

export interface OpsPieChartData {
  id?: string;
  title: string;
  subtitle?: string;
  labels: OpsChartLabels;
  segments: Array<{ id?: string; label: string; value: number; color?: string }>;
  valueFormat?: "number" | "currency" | "percent";
  currency?: string;
  locale?: string;
  height?: number;
  showLegend?: boolean;
}`,
  fields: [
    { name: "title", type: "string", required: true, description: "Chart heading." },
    { name: "labels", type: "OpsChartLabels", required: true, description: "All chart wrapper, empty-state, trend, and breakdown copy." },
    ...chartLabelsFields,
    { name: "segments", type: "OpsDonutChartSegment[]", required: true, description: "Non-negative values and labels for each slice." },
    { name: "valueFormat / currency / locale", type: "string", required: false, description: "Optional regional formatting for values." },
    { name: "height / showLegend", type: "number / boolean", required: false, description: "Chart height and visibility of the breakdown legend." },
  ],
};

export const scatterChartSchema = {
  name: "OpsScatterChartData",
  description: "Grouped numeric points for comparing two measures, with independent formatting per axis.",
  typescriptInterface: `${chartLabelsInterface}

export interface OpsScatterChartData {
  id?: string;
  title: string;
  subtitle?: string;
  labels: OpsChartLabels;
  xAxisLabel: string;
  yAxisLabel: string;
  series: Array<{ id?: string; label: string; data: Array<{ id?: string | number; x: number; y: number }>; color?: string; markerSize?: number }>;
  xValueFormat?: "number" | "currency" | "percent";
  yValueFormat?: "number" | "currency" | "percent";
  currency?: string;
  locale?: string;
  height?: number;
  showLegend?: boolean;
}`,
  fields: [
    { name: "title / xAxisLabel / yAxisLabel", type: "string", required: true, description: "Chart title and numeric axis labels." },
    { name: "labels", type: "OpsChartLabels", required: true, description: "All chart wrapper, empty-state, trend, and breakdown copy." },
    ...chartLabelsFields,
    { name: "series", type: "OpsScatterSeries[]", required: true, description: "Named point groups. Each point supplies numeric x and y values." },
    { name: "xValueFormat / yValueFormat", type: "'number' | 'currency' | 'percent'", required: false, description: "Format each axis independently." },
    { name: "height / showLegend", type: "number / boolean", required: false, description: "Optional chart height and series legend visibility." },
  ],
};

export const radarChartSchema = {
  name: "OpsRadarChartData",
  description: "Comparable named series mapped across a shared set of performance metrics.",
  typescriptInterface: `${chartLabelsInterface}

export interface OpsRadarChartData {
  id?: string;
  title: string;
  subtitle?: string;
  labels: OpsChartLabels;
  metrics: string[];
  series: Array<{ id?: string; label: string; data: number[]; color?: string; fillArea?: boolean }>;
  max?: number;
  height?: number;
  showLegend?: boolean;
}`,
  fields: [
    { name: "title", type: "string", required: true, description: "Chart heading." },
    { name: "labels", type: "OpsChartLabels", required: true, description: "All chart wrapper, empty-state, trend, and breakdown copy." },
    ...chartLabelsFields,
    { name: "metrics", type: "string[]", required: true, description: "Three or more axes shared by every series." },
    { name: "series", type: "OpsRadarSeries[]", required: true, description: "Named numeric series with one value per metric." },
    { name: "max / height / showLegend", type: "number / boolean", required: false, description: "Optional radial maximum, chart height, and legend visibility." },
  ],
};

export const gaugeChartSchema = {
  name: "OpsGaugeChartData",
  description: "A single bounded measure with locale-aware formatting and an optional semantic color.",
  typescriptInterface: `${chartLabelsInterface}

export interface OpsGaugeChartData {
  id?: string;
  title: string;
  subtitle?: string;
  labels: OpsChartLabels;
  value: number;
  valueMin?: number;
  valueMax?: number;
  valueFormat?: "number" | "currency" | "percent";
  currency?: string;
  locale?: string;
  height?: number;
  color?: string;
}`,
  fields: [
    { name: "title / value", type: "string / number", required: true, description: "Label and current measure." },
    { name: "labels", type: "OpsChartLabels", required: true, description: "All chart wrapper, empty-state, trend, and breakdown copy." },
    ...chartLabelsFields,
    { name: "valueMin / valueMax", type: "number", required: false, description: "Bounds of the gauge scale; defaults to 0 and 100." },
    { name: "valueFormat / currency / locale", type: "string", required: false, description: "Optional regional formatting for the center value." },
    { name: "color / height", type: "string / number", required: false, description: "Override semantic color or chart height." },
  ],
};

export const sparklineChartSchema = {
  name: "OpsSparklineChartData",
  description: "Ordered values for compact line or bar trends with a current value and previous-point comparison.",
  typescriptInterface: `${chartLabelsInterface}

export interface OpsSparklineChartData {
  id?: string;
  title: string;
  subtitle?: string;
  labels: OpsChartLabels;
  values: number[];
  valueFormat?: "number" | "currency" | "percent";
  currency?: string;
  locale?: string;
  height?: number;
  color?: string;
  plotType?: "line" | "bar";
  area?: boolean;
}`,
  fields: [
    { name: "title / values", type: "string / number[]", required: true, description: "Trend label and ordered numeric values." },
    { name: "labels", type: "OpsChartLabels", required: true, description: "All chart wrapper, empty-state, trend, and breakdown copy." },
    ...chartLabelsFields,
    { name: "plotType", type: "'line' | 'bar'", required: false, default: "line", description: "Choose a compact line or bar plot." },
    { name: "valueFormat / currency / locale", type: "string", required: false, description: "Optional regional formatting for the current value and tooltip." },
    { name: "color / height / area", type: "string / number / boolean", required: false, description: "Optional accent, plot height, and line fill." },
  ],
};
