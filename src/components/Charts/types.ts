import type { RegionFormat } from "../../types";

export type OpsChartValueFormat = "number" | "currency" | "percent";

/** User supplied copy for chart wrappers, empty states, and compact trend metadata. */
export interface OpsChartLabels {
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
}

interface OpsChartDataBase extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  labels: OpsChartLabels;
}

/** A named measure rendered as a horizontal bar or a second visual encoding. */
export interface OpsChartMeasure {
  id?: string;
  label: string;
  value: number;
  color?: string;
}

export interface OpsChartSeries {
  id?: string;
  label: string;
  data: readonly (number | null)[];
  color?: string;
  /** Series with the same stack key are stacked in bar and area charts. */
  stack?: string;
}

export interface OpsCartesianChartData extends OpsChartDataBase {
  categories: readonly string[];
  series: readonly OpsChartSeries[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
  showLegend?: boolean;
}

export interface OpsDonutChartSegment {
  id?: string;
  label: string;
  value: number;
  color?: string;
}

export interface OpsDonutChartData extends OpsChartDataBase {
  segments: readonly OpsDonutChartSegment[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
  innerRadius?: number;
  centerValue?: string;
  centerLabel?: string;
}

export interface OpsPieChartData extends OpsChartDataBase {
  segments: readonly OpsDonutChartSegment[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
  showLegend?: boolean;
}

export interface OpsScatterPoint {
  id?: string | number;
  x: number;
  y: number;
}

export interface OpsScatterSeries {
  id?: string;
  label: string;
  data: readonly OpsScatterPoint[];
  color?: string;
  markerSize?: number;
}

export interface OpsScatterChartData extends OpsChartDataBase {
  xAxisLabel: string;
  yAxisLabel: string;
  series: readonly OpsScatterSeries[];
  xValueFormat?: OpsChartValueFormat;
  yValueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
  showLegend?: boolean;
}

export interface OpsRadarSeries {
  id?: string;
  label: string;
  data: readonly number[];
  color?: string;
  fillArea?: boolean;
}

export interface OpsRadarChartData extends OpsChartDataBase {
  metrics: readonly string[];
  series: readonly OpsRadarSeries[];
  max?: number;
  height?: number;
  showLegend?: boolean;
}

export interface OpsGaugeChartData extends OpsChartDataBase {
  value: number;
  valueMin?: number;
  valueMax?: number;
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
  color?: string;
}

export interface OpsSparklineChartData extends OpsChartDataBase {
  values: readonly number[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
  color?: string;
  plotType?: "line" | "bar";
  area?: boolean;
}

export interface OpsHistogramBin { label: string; value: number; color?: string }
export interface OpsHistogramChartData extends OpsChartDataBase {
  bins: readonly OpsHistogramBin[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}

export interface OpsBoxPlotSummary {
  min: number;
  firstQuartile: number;
  median: number;
  thirdQuartile: number;
  max: number;
  outliers?: readonly number[];
}
export interface OpsBoxPlotChartData extends OpsChartDataBase {
  categories: readonly { label: string; summary: OpsBoxPlotSummary; color?: string }[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}

export interface OpsWaterfallStep { label: string; value: number; color?: string }
export interface OpsWaterfallChartData extends OpsChartDataBase {
  startLabel: string;
  startValue: number;
  steps: readonly OpsWaterfallStep[];
  endLabel: string;
  endValue?: number;
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}

export interface OpsFunnelStage { label: string; value: number; detail?: string; color?: string }
export interface OpsFunnelChartData extends OpsChartDataBase {
  stages: readonly OpsFunnelStage[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}

export interface OpsTreemapItem { id?: string; label: string; value: number; group?: string; color?: string }
export interface OpsTreemapChartData extends OpsChartDataBase {
  items: readonly OpsTreemapItem[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}

export interface OpsHeatmapRow { label: string; values: readonly (number | null)[] }
export interface OpsHeatmapChartData extends OpsChartDataBase {
  columns: readonly string[];
  rows: readonly OpsHeatmapRow[];
  min?: number;
  max?: number;
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}

export interface OpsCalendarHeatmapDay { date: string; value: number }
export interface OpsCalendarHeatmapChartData extends OpsChartDataBase {
  days: readonly OpsCalendarHeatmapDay[];
  weekStartsOn?: 0 | 1;
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}

export interface OpsCandlestickPoint { label: string; open: number; high: number; low: number; close: number }
export interface OpsCandlestickChartData extends OpsChartDataBase {
  points: readonly OpsCandlestickPoint[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}

export interface OpsBulletRange { from: number; to: number; color?: string; label?: string }
export interface OpsBulletItem { label: string; value: number; target: number; ranges: readonly OpsBulletRange[]; detail?: string }
export interface OpsBulletChartData extends OpsChartDataBase {
  items: readonly OpsBulletItem[];
  max?: number;
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}

/** Timeline positions use a normalized 0–100 scale so hosts can supply any date range. */
export interface OpsTimelineItem { label: string; start: number; end: number; color?: string }
export interface OpsTimelineLane { label: string; items: readonly OpsTimelineItem[] }
export interface OpsTimelineChartData extends OpsChartDataBase {
  startLabel: string;
  endLabel: string;
  lanes: readonly OpsTimelineLane[];
  height?: number;
}

export interface OpsSankeyNode { id: string; label: string; stage: number; color?: string }
export interface OpsSankeyLink { source: string; target: string; value: number; color?: string }
export interface OpsSankeyChartData extends OpsChartDataBase {
  nodes: readonly OpsSankeyNode[];
  links: readonly OpsSankeyLink[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}

export interface OpsBubblePoint { id?: string; label: string; x: number; y: number; size: number; color?: string }
export interface OpsBubbleChartData extends OpsChartDataBase {
  xAxisLabel: string;
  yAxisLabel: string;
  sizeLabel?: string;
  points: readonly OpsBubblePoint[];
  xValueFormat?: OpsChartValueFormat;
  yValueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}

export interface OpsComboSeries { id?: string; label: string; values: readonly number[]; color?: string; valueFormat?: OpsChartValueFormat; currency?: string }
export interface OpsComboChartData extends OpsChartDataBase {
  categories: readonly string[];
  bars: readonly OpsComboSeries[];
  lines: readonly OpsComboSeries[];
  lineAxis?: { min?: number; max?: number; label?: string };
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}

export interface OpsDivergingBarItem { label: string; value: number; color?: string; detail?: string }
export interface OpsDivergingBarChartData extends OpsChartDataBase {
  items: readonly OpsDivergingBarItem[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}

export interface OpsRangePoint { label: string; low: number; high: number; value?: number; color?: string }
export interface OpsRangeChartData extends OpsChartDataBase {
  points: readonly OpsRangePoint[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
}
