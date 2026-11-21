import type { ComponentDoc, FeatureGroup } from "../../types";
import { MetricCard } from "@simplishelf/opscards";
import { metricGroups } from "./data";

const metricCardCount = metricGroups.reduce((count, group) => count + group.metrics.length, 0);

const metricCardExampleCode = `import React from "react";
import { MetricCard, type MetricCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const metricGroups: Array<{ title: string; metrics: MetricCardData[] }> = ${JSON.stringify(metricGroups, null, 2)};

export default function MetricCardDashboardExample() {
  return (
    <div style={{ display: "grid", width: "100%", gap: 26 }}>
      {metricGroups.map((group) => (
        <section key={group.title} style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <h3 style={{ margin: 0, color: "#26342b", fontSize: 18, fontWeight: 700 }}>{group.title}</h3>
            <span style={{ color: "#738078", fontSize: 12, fontWeight: 650 }}>{group.metrics.length} metrics</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 16 }}>
            {group.metrics.map((metric) => (
              <MetricCard key={metric.id ?? metric.label} data={metric} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}`;

export const metricsComponents: ComponentDoc[] = [
  {
    id: "metric-card",
    name: "MetricCard",
    category: "Metrics",
    description: `Dashboard KPI card with ${metricCardCount} live examples for sales, inventory, fulfillment, payments, purchasing, and customer operations.`,
    tags: ["KPI", "Analytics", "Sparkline", "Dashboard", `${metricCardCount} Examples`],
    props: [
      { name: "data", type: "MetricCardData", required: true, description: "Metric details (label, value, format, currency, caller-supplied value/change suffixes, comparisonLabel, detail, and trend array)." },
      { name: "className", type: "string", required: false, description: "Optional CSS class override." },
      { name: "style", type: "CSSProperties", required: false, description: "Inline styling override." },
    ],
    code: metricCardExampleCode,
    render: () => (
      <div style={{ display: "grid", width: "100%", gap: "26px" }}>
        {metricGroups.map((group) => (
          <section key={group.title} style={{ display: "grid", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <h3 style={{ margin: 0, color: "#26342b", fontSize: "18px", fontWeight: 700 }}>{group.title}</h3>
              <span style={{ color: "#738078", fontSize: "12px", fontWeight: 650 }}>{group.metrics.length} metrics</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: "16px" }}>
              {group.metrics.map((metric) => (
                <MetricCard key={metric.id ?? metric.label} data={metric} />
              ))}
            </div>
          </section>
        ))}
      </div>
    ),
  },
];

export const metricsCategory: FeatureGroup = {
  id: "Metrics",
  name: "Metrics & KPIs",
  icon: "chart",
  badge: `1 Card · ${metricCardCount} Examples`,
  description: "Sales, inventory, fulfillment, payment, purchasing, catalog health, and customer KPIs based on the SimplyShelf dashboard.",
  components: metricsComponents,
};
