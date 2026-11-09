import type { MetricCardData } from "@simplishelf/opscards";

export const metricCurrencyData: MetricCardData = {
  label: "Monthly Net Revenue",
  value: 284500,
  format: "currency",
  currency: "USD",
  change: 14.8,
  comparisonLabel: "vs. previous 30 days",
  detail: "Reflects gross sales minus processed refunds and returns.",
  trend: [180, 210, 205, 230, 250, 240, 260, 275, 285],
};

export const metricUnitsData: MetricCardData = {
  label: "Units Picked & Dispatched",
  value: 14820,
  format: "compact",
  change: 8.2,
  comparisonLabel: "vs. target capacity",
  trend: [10000, 11200, 12500, 13100, 14200, 14820],
};

export const metricPercentData: MetricCardData = {
  label: "Fulfillment On-Time Rate",
  value: 99.4,
  format: "percent",
  change: 0.6,
  comparisonLabel: "vs. SLA threshold (98.5%)",
  trend: [98.1, 98.4, 98.9, 99.1, 99.2, 99.4],
};

export const metricNegativeData: MetricCardData = {
  label: "Return Merchandise Rate",
  value: 2.1,
  format: "percent",
  change: -0.8,
  comparisonLabel: "vs. last quarter",
  trend: [3.4, 3.1, 2.9, 2.6, 2.4, 2.1],
};

