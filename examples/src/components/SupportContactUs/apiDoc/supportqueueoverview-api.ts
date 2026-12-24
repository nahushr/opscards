import type { ComponentDoc } from "../../../types";

export const supportQueueOverviewApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "support-queue-overview-card",
  name: "SupportQueueOverviewCard",
  description: "Compact support operations dashboard for ticket volume, response and resolution health, SLA risk, satisfaction, and channel availability.",
  tags: ["Support", "SLA", "Dashboard", "Customer Service"],
  props: [
    { name: "data", type: "SupportQueueOverviewCardData", required: true, description: "Title, service health, and an arbitrary host-provided list of queue metrics." },
    { name: "onMetricClick", type: "(metric: SupportQueueMetric) => void", required: false, description: "Makes each metric interactive and reports the selected metric." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Host layout and test hooks." },
  ],
  dataSchema: {
    name: "SupportQueueOverviewCardData",
    description: "Each support KPI and icon is provided by the consuming application.",
    typescriptInterface: `export interface SupportQueueMetric {\n  id: string; label: string; value: string | number;\n  detail?: string; tone?: "green" | "blue" | "amber" | "red" | "neutral"; progress?: number;\n}`,
    fields: [
      { name: "metrics", type: "readonly SupportQueueMetric[]", required: true, description: "Queue totals, SLA rates, CSAT, backlog, and other caller-selected KPIs." },
      { name: "serviceHealth", type: "string", required: false, description: "Optional operational status for customer support channels." },
    ],
  },
};

