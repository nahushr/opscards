import type { RegionFormat } from "../../types";

export type OpsChartValueFormat = "number" | "currency" | "percent";

export interface OpsChartSeries {
  id?: string;
  label: string;
  data: readonly (number | null)[];
  color?: string;
  /** Series with the same stack key are stacked in bar and area charts. */
  stack?: string;
}

export interface OpsCartesianChartData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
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

export interface OpsDonutChartData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  segments: readonly OpsDonutChartSegment[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
  innerRadius?: number;
  centerValue?: string;
  centerLabel?: string;
}

export interface OpsPieChartData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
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

export interface OpsScatterChartData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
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

export interface OpsRadarChartData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  metrics: readonly string[];
  series: readonly OpsRadarSeries[];
  max?: number;
  height?: number;
  showLegend?: boolean;
}

export interface OpsGaugeChartData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  value: number;
  valueMin?: number;
  valueMax?: number;
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
  color?: string;
}

export interface OpsSparklineChartData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  values: readonly number[];
  valueFormat?: OpsChartValueFormat;
  currency?: string;
  height?: number;
  color?: string;
  plotType?: "line" | "bar";
  area?: boolean;
}
