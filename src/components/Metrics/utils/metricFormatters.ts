import {
  formatOpsCompactCurrency,
  formatOpsCompactNumber,
  formatOpsNumber,
} from "../../../utils/formatters";
import type { RegionFormat } from "../../../types";
import type { MetricValueFormat } from "../metricsTypes";

export interface MetricFormatOptions extends RegionFormat {
  format?: MetricValueFormat;
  currency?: string;
}

export function formatMetricDisplayValue(value: number, options: MetricFormatOptions = {}): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  const locale = options.locale ?? "en-US";
  if (options.format === "currency") {
    return formatOpsCompactCurrency(safeValue, {
      locale,
      currency: options.currency,
      currencyDisplay: options.currencyDisplay,
    });
  }
  if (options.format === "percent") {
    return `${formatOpsNumber(safeValue, locale, { maximumFractionDigits: 1 })}%`;
  }
  return formatOpsCompactNumber(safeValue, locale);
}

export function clampMetricProgress(value: number, maximum: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(maximum) || maximum <= 0) return 0;
  return Math.min(100, Math.max(0, (value / maximum) * 100));
}
