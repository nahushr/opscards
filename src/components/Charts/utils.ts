import {
  formatOpsCompactCurrency,
  formatOpsCompactNumber,
  formatOpsNumber,
} from "../../utils/formatters";
import type { OpsCartesianChartData, OpsChartSeries, OpsChartValueFormat } from "./types";

export const OPS_CHART_PALETTE = [
  "var(--app-primary, #16836d)",
  "var(--app-warning, #d59a45)",
  "var(--app-success, #6f8060)",
  "var(--app-error, #b56359)",
  "var(--app-tertiary, #7c72a5)",
] as const;

export function formatOpsChartValue(
  value: number,
  data: { locale?: string; currency?: string; currencyDisplay?: "symbol" | "narrowSymbol" | "code"; valueFormat?: OpsChartValueFormat },
): string {
  if (data.valueFormat === "currency") {
    return formatOpsCompactCurrency(value, {
      locale: data.locale,
      currency: data.currency,
      currencyDisplay: data.currencyDisplay,
    });
  }
  if (data.valueFormat === "percent") {
    return `${formatOpsNumber(value, data.locale, { maximumFractionDigits: 1 })}%`;
  }
  return formatOpsCompactNumber(value, data.locale);
}

export function clampChartValue(value: number, min: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(min) || !Number.isFinite(max) || max <= min) return 0;
  return Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
}

export function finiteChartValues(values: readonly (number | null | undefined)[]): number[] {
  return values.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
}

export function normalizeOpsChartSeries(
  series: readonly OpsChartSeries[],
  categories: readonly string[],
  data: OpsCartesianChartData,
  area = false,
) {
  return series.map((item, index) => ({
    id: item.id ?? `series-${index + 1}`,
    label: item.label,
    data: categories.map((_, dataIndex) => {
      const value = item.data[dataIndex];
      return typeof value === "number" && Number.isFinite(value) ? value : null;
    }),
    color: item.color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length],
    valueFormatter: (value: number | null) => value == null ? "" : formatOpsChartValue(value, data),
    ...(item.stack ? { stack: item.stack } : {}),
    ...(area ? { area: true } : {}),
  }));
}
