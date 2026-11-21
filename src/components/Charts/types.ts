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
}

interface OpsChartDataBase extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  labels: OpsChartLabels;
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
