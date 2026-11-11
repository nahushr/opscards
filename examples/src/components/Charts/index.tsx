import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  OpsAreaChartCard,
  OpsBarChartCard,
  OpsDonutChartCard,
  OpsGaugeChartCard,
  OpsHorizontalBarChartCard,
  OpsLineChartCard,
  OpsPieChartCard,
  OpsRadarChartCard,
  OpsScatterChartCard,
  OpsSparklineChartCard,
  OpsStackedBarChartCard,
} from "@simplishelf/opscards";
import {
  categoryRevenueData,
  channelOrdersData,
  discountSellThroughData,
  fulfillmentVolumeData,
  fulfillmentStagesData,
  netSalesSparklineData,
  openOrdersSparklineData,
  orderStatusData,
  salesChannelShareData,
  salesTrendData,
  shippingSlaData,
  warehousePerformanceData,
} from "./data";
import {
  buildChartExampleCode,
  cartesianChartSchema,
  donutChartSchema,
  gaugeChartSchema,
  pieChartSchema,
  radarChartSchema,
  scatterChartSchema,
  sparklineChartSchema,
} from "./utils";

const sharedProps = [
  { name: "onClick", type: "(data) => void", required: false, description: "Called when the chart card is clicked." },
  { name: "onHover", type: "(data) => void", required: false, description: "Called when the pointer enters the chart card." },
  { name: "className", type: "string", required: false, description: "Optional CSS class for layout or app styling." },
  { name: "style", type: "CSSProperties", required: false, description: "Optional inline sizing or positioning styles." },
];

const chartDocs: ComponentDoc[] = [
  {
    id: "ops-line-chart-card",
    name: "OpsLineChartCard",
    category: "Charts",
    description: "Responsive line chart card for comparing operational trends over time, with multiple series and locale-aware values.",
    tags: ["Line Chart", "Trend", "Revenue", "Analytics"],
    props: [
      { name: "data", type: "OpsCartesianChartData", required: true, description: "Chart title, categories, series, and optional value formatting." },
      ...sharedProps,
    ],
    dataSchema: cartesianChartSchema,
    code: buildChartExampleCode("OpsLineChartCard", "OpsCartesianChartData", "salesTrend", salesTrendData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsLineChartCard data={salesTrendData} />
      </div>
    ),
  },
  {
    id: "ops-area-chart-card",
    name: "OpsAreaChartCard",
    category: "Charts",
    description: "Area chart card for showing order volume over time, including stacked series for packed and awaiting-carrier work.",
    tags: ["Area Chart", "Fulfillment", "Stacked Series"],
    props: [
      { name: "data", type: "OpsCartesianChartData", required: true, description: "Chart title, categories, series, and optional value formatting." },
      ...sharedProps,
    ],
    dataSchema: cartesianChartSchema,
    code: buildChartExampleCode("OpsAreaChartCard", "OpsCartesianChartData", "fulfillmentVolume", fulfillmentVolumeData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsAreaChartCard data={fulfillmentVolumeData} />
      </div>
    ),
  },
  {
    id: "ops-bar-chart-card",
    name: "OpsBarChartCard",
    category: "Charts",
    description: "Grouped bar chart card for comparing order volume across storefront, marketplace, and wholesale channels.",
    tags: ["Bar Chart", "Comparison", "Channels"],
    props: [
      { name: "data", type: "OpsCartesianChartData", required: true, description: "Chart title, categories, series, and optional value formatting." },
      ...sharedProps,
    ],
    dataSchema: cartesianChartSchema,
    code: buildChartExampleCode("OpsBarChartCard", "OpsCartesianChartData", "channelOrders", channelOrdersData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsBarChartCard data={channelOrdersData} />
      </div>
    ),
  },
  {
    id: "ops-donut-chart-card",
    name: "OpsDonutChartCard",
    category: "Charts",
    description: "Donut chart card for showing a status or category mix with a centered total and responsive legend.",
    tags: ["Donut Chart", "Status Mix", "Breakdown"],
    props: [
      { name: "data", type: "OpsDonutChartData", required: true, description: "Chart title, labeled segments, and optional center summary." },
      ...sharedProps,
    ],
    dataSchema: donutChartSchema,
    code: buildChartExampleCode("OpsDonutChartCard", "OpsDonutChartData", "orderStatus", orderStatusData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsDonutChartCard data={orderStatusData} />
      </div>
    ),
  },
  {
    id: "ops-stacked-bar-chart-card",
    name: "OpsStackedBarChartCard",
    category: "Charts",
    description: "Stacked bars show how operational stages contribute to each category's total workload.",
    tags: ["Stacked Bar", "Fulfillment", "Workload Mix", "Comparison"],
    props: [
      { name: "data", type: "OpsCartesianChartData", required: true, description: "Categories and series. Explicit stack keys are respected; ungrouped series share a default stack." },
      ...sharedProps,
    ],
    dataSchema: cartesianChartSchema,
    code: buildChartExampleCode("OpsStackedBarChartCard", "OpsCartesianChartData", "fulfillmentStages", fulfillmentStagesData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsStackedBarChartCard data={fulfillmentStagesData} />
      </div>
    ),
  },
  {
    id: "ops-horizontal-bar-chart-card",
    name: "OpsHorizontalBarChartCard",
    category: "Charts",
    description: "Horizontal ranked bars provide room for long category names and make relative performance easy to scan.",
    tags: ["Horizontal Bar", "Ranking", "Revenue", "Comparison"],
    props: [
      { name: "data", type: "OpsCartesianChartData", required: true, description: "Categories and one or more comparable value series." },
      ...sharedProps,
    ],
    dataSchema: cartesianChartSchema,
    code: buildChartExampleCode("OpsHorizontalBarChartCard", "OpsCartesianChartData", "categoryRevenue", categoryRevenueData),
    render: () => (
      <div style={{ width: "100%", marginRight: "auto" }}>
        <OpsHorizontalBarChartCard data={categoryRevenueData} />
      </div>
    ),
  },
  {
    id: "ops-pie-chart-card",
    name: "OpsPieChartCard",
    category: "Charts",
    description: "A proportional breakdown for comparing channel, payment, inventory, or order composition at a glance.",
    tags: ["Pie Chart", "Composition", "Revenue", "Breakdown"],
    props: [
      { name: "data", type: "OpsPieChartData", required: true, description: "Named non-negative segments, optional colors, and regional number formatting." },
      ...sharedProps,
    ],
    dataSchema: pieChartSchema,
    code: buildChartExampleCode("OpsPieChartCard", "OpsPieChartData", "salesChannelShare", salesChannelShareData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsPieChartCard data={salesChannelShareData} />
      </div>
    ),
  },
  {
    id: "ops-scatter-chart-card",
    name: "OpsScatterChartCard",
    category: "Charts",
    description: "Scatter plot for finding relationships, clusters, and outliers across two operational measures.",
    tags: ["Scatter Plot", "Correlation", "Promotions", "Inventory"],
    props: [
      { name: "data", type: "OpsScatterChartData", required: true, description: "Named x/y point series, axis labels, and independent axis formats." },
      ...sharedProps,
    ],
    dataSchema: scatterChartSchema,
    code: buildChartExampleCode("OpsScatterChartCard", "OpsScatterChartData", "discountSellThrough", discountSellThroughData),
    render: () => (
      <div style={{ maxWidth: "760px" }}>
        <OpsScatterChartCard data={discountSellThroughData} />
      </div>
    ),
  },
  {
    id: "ops-radar-chart-card",
    name: "OpsRadarChartCard",
    category: "Charts",
    description: "Radar chart for comparing teams, locations, or service profiles across a shared set of metrics.",
    tags: ["Radar Chart", "Performance", "Service Levels", "Comparison"],
    props: [
      { name: "data", type: "OpsRadarChartData", required: true, description: "Three or more metrics and named series with one value per metric." },
      ...sharedProps,
    ],
    dataSchema: radarChartSchema,
    code: buildChartExampleCode("OpsRadarChartCard", "OpsRadarChartData", "warehousePerformance", warehousePerformanceData),
    render: () => (
      <div style={{ maxWidth: "680px" }}>
        <OpsRadarChartCard data={warehousePerformanceData} />
      </div>
    ),
  },
  {
    id: "ops-gauge-chart-card",
    name: "OpsGaugeChartCard",
    category: "Charts",
    description: "Gauge for a single bounded measure such as service-level attainment, utilization, or target progress.",
    tags: ["Gauge", "KPI", "SLA", "Target"],
    props: [
      { name: "data", type: "OpsGaugeChartData", required: true, description: "Current value, optional scale bounds, regional value format, and accent color." },
      ...sharedProps,
    ],
    dataSchema: gaugeChartSchema,
    code: buildChartExampleCode("OpsGaugeChartCard", "OpsGaugeChartData", "shippingSla", shippingSlaData),
    render: () => (
      <div style={{ maxWidth: "460px" }}>
        <OpsGaugeChartCard data={shippingSlaData} />
      </div>
    ),
  },
  {
    id: "ops-sparkline-chart-card",
    name: "OpsSparklineChartCard",
    category: "Charts",
    description: "Compact line or bar trend card with current value, change from the previous point, and hover values.",
    tags: ["Sparkline", "Trend", "Compact KPI", "Dashboard"],
    props: [
      { name: "data", type: "OpsSparklineChartData", required: true, description: "Ordered values, regional value format, and optional line/bar display settings." },
      ...sharedProps,
    ],
    dataSchema: sparklineChartSchema,
    code: `import React from "react";
import { OpsSparklineChartCard, type OpsSparklineChartData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const netSales: OpsSparklineChartData = ${JSON.stringify(netSalesSparklineData, null, 2)};
const openOrders: OpsSparklineChartData = ${JSON.stringify(openOrdersSparklineData, null, 2)};

export default function OpsSparklineChartCardExample() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
      <OpsSparklineChartCard data={netSales} />
      <OpsSparklineChartCard data={openOrders} />
    </div>
  );
}`,
    render: () => (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
        <OpsSparklineChartCard data={netSalesSparklineData} />
        <OpsSparklineChartCard data={openOrdersSparklineData} />
      </div>
    ),
  },
];

export const chartsCategory: FeatureGroup = {
  id: "Charts",
  name: "Charts & Graphs",
  icon: "charts",
  badge: `${chartDocs.length} Components`,
  description: "Data-first operational charts: line, area, grouped/stacked/horizontal bars, pie, donut, scatter, radar, gauge, and compact sparklines.",
  components: chartDocs,
};
