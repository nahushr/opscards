import React from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { MetricCard, type MetricCardData } from "@simplishelf/opscards";
import { metricCurrencyData, metricUnitsData, metricPercentData, metricNegativeData } from "./data";

export const metricsComponents: ComponentDoc[] = [
  {
    id: "metric-card",
    name: "MetricCard",
    category: "Metrics",
    description: "Operational KPI card featuring compact numbers, auto-currency formatting, SVG trend sparklines, and month-over-month delta indicators.",
    tags: ["KPI", "Analytics", "Sparkline", "Dashboard"],
    props: [
      { name: "data", type: "MetricCardData", required: true, description: "Metric details (label, value, format, change, comparisonLabel, trend array)." },
      { name: "className", type: "string", required: false, description: "Optional CSS class override." },
      { name: "style", type: "CSSProperties", required: false, description: "Inline styling override." },
    ],
    code: `import React from "react";
import { MetricCard, type MetricCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const revenue: MetricCardData = {
  label: "Monthly Net Revenue",
  value: 284500,
  format: "currency",
  currency: "USD",
  change: 14.8,
  comparisonLabel: "vs. previous 30 days",
  detail: "Reflects gross sales minus processed refunds.",
  trend: [180, 210, 205, 230, 250, 240, 260, 275, 285],
};

export default function MetricCardExample() {
  return (
    <div style={{ maxWidth: 360 }}>
      <MetricCard data={revenue} />
    </div>
  );
}`,
    render: () => (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" }}>
        <MetricCard data={metricCurrencyData} />
        <MetricCard data={metricUnitsData} />
        <MetricCard data={metricPercentData} />
        <MetricCard data={metricNegativeData} />
      </div>
    ),
  },
];

export const metricsCategory: FeatureGroup = {
  id: "Metrics",
  name: "Metrics & KPIs",
  icon: "chart",
  badge: "1 Card · 4 Variants",
  description: "Executive KPIs, sparklines, formatted currency counters, and delta percentages.",
  components: metricsComponents,
};
