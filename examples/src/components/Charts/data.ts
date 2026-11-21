import type {
  OpsCartesianChartData,
  OpsDonutChartData,
  OpsGaugeChartData,
  OpsPieChartData,
  OpsRadarChartData,
  OpsScatterChartData,
  OpsSparklineChartData,
} from "@simplishelf/opscards";

const chartLabels = {
  chartAriaTemplate: "{title} chart",
  emptyStateTitle: "No chart data yet",
  emptyStateDescription: "Add categories and values to display this chart.",
  trendAriaTemplate: "{title} trend",
  trendComparisonTemplate: "{change} vs previous",
  breakdownAriaTemplate: "{title} breakdown",
};

export const salesTrendData: OpsCartesianChartData = {
  id: "sales-trend",
  title: "Net sales trend",
  labels: chartLabels,
  subtitle: "Six month view · net and gross sales",
  categories: ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"],
  valueFormat: "currency",
  currency: "USD",
  locale: "en-US",
  series: [
    { id: "net-sales", label: "Net sales", data: [182400, 196800, 204200, 218600, 237900, 261500], color: "#16836d" },
    { id: "gross-sales", label: "Gross sales", data: [207100, 221400, 231800, 246700, 269100, 294200], color: "#d59a45" },
  ],
};

export const fulfillmentVolumeData: OpsCartesianChartData = {
  id: "fulfillment-volume",
  title: "Fulfillment volume",
  labels: chartLabels,
  subtitle: "Orders packed and handed to the carrier each week",
  categories: ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"],
  valueFormat: "number",
  locale: "en-US",
  series: [
    { id: "packed", label: "Packed", data: [680, 740, 810, 790, 920], color: "#16836d", stack: "orders" },
    { id: "awaiting-carrier", label: "Awaiting carrier", data: [120, 145, 132, 108, 96], color: "#d59a45", stack: "orders" },
  ],
};

export const channelOrdersData: OpsCartesianChartData = {
  id: "channel-orders",
  title: "Orders by sales channel",
  labels: chartLabels,
  subtitle: "Compare channel performance over the last four weeks",
  categories: ["Week 1", "Week 2", "Week 3", "Week 4"],
  valueFormat: "number",
  locale: "en-US",
  series: [
    { id: "storefront", label: "Storefront", data: [420, 468, 510, 574], color: "#16836d" },
    { id: "marketplace", label: "Marketplace", data: [236, 251, 288, 302], color: "#d59a45" },
    { id: "wholesale", label: "Wholesale", data: [94, 103, 121, 146], color: "#7c72a5" },
  ],
};

export const orderStatusData: OpsDonutChartData = {
  id: "orders-by-status",
  title: "Orders by status",
  labels: chartLabels,
  subtitle: "Current order mix across the operation",
  centerValue: "876",
  centerLabel: "total orders",
  segments: [
    { id: "completed", label: "Completed", value: 672, color: "#16836d" },
    { id: "processing", label: "Processing", value: 142, color: "#d59a45" },
    { id: "cancelled", label: "Cancelled", value: 38, color: "#b56359" },
    { id: "return-requested", label: "Return requested", value: 24, color: "#7c72a5" },
  ],
};

export const salesChannelShareData: OpsPieChartData = {
  id: "sales-channel-share",
  title: "Revenue by sales channel",
  labels: chartLabels,
  subtitle: "Net revenue mix for the current quarter",
  valueFormat: "currency",
  currency: "USD",
  locale: "en-US",
  segments: [
    { id: "storefront", label: "Storefront", value: 842500, color: "#16836d" },
    { id: "marketplace", label: "Marketplace", value: 521300, color: "#d59a45" },
    { id: "wholesale", label: "Wholesale", value: 386200, color: "#7c72a5" },
    { id: "retail", label: "Retail partners", value: 194800, color: "#b56359" },
  ],
};

export const discountSellThroughData: OpsScatterChartData = {
  id: "discount-sell-through",
  title: "Discount vs. sell-through",
  labels: chartLabels,
  subtitle: "Each point is a product category; compare promotion depth with weekly unit sales",
  xAxisLabel: "Discount rate",
  yAxisLabel: "Units sold per week",
  xValueFormat: "percent",
  yValueFormat: "number",
  locale: "en-US",
  series: [
    {
      id: "apparel",
      label: "Apparel",
      color: "#16836d",
      data: [
        { id: "outerwear", x: 8, y: 74 },
        { id: "basics", x: 12, y: 118 },
        { id: "footwear", x: 18, y: 152 },
        { id: "accessories", x: 24, y: 206 },
        { id: "seasonal", x: 31, y: 284 },
      ],
    },
    {
      id: "equipment",
      label: "Equipment",
      color: "#d59a45",
      data: [
        { id: "packs", x: 6, y: 48 },
        { id: "lighting", x: 11, y: 82 },
        { id: "hydration", x: 16, y: 124 },
        { id: "camp-kitchen", x: 22, y: 168 },
      ],
    },
    {
      id: "home",
      label: "Home goods",
      color: "#7c72a5",
      data: [
        { id: "storage", x: 5, y: 61 },
        { id: "textiles", x: 14, y: 113 },
        { id: "organization", x: 21, y: 178 },
      ],
    },
  ],
};

export const warehousePerformanceData: OpsRadarChartData = {
  id: "warehouse-performance",
  title: "Warehouse service profile",
  labels: chartLabels,
  subtitle: "Compare fulfillment quality across five operational measures",
  metrics: ["Pick accuracy", "Inventory match", "On-time dispatch", "Pack accuracy", "Returns handled"],
  max: 100,
  height: 340,
  series: [
    { id: "austin", label: "Austin", color: "#16836d", data: [96, 91, 88, 98, 82] },
    { id: "toronto", label: "Toronto", color: "#d59a45", data: [91, 95, 93, 90, 88] },
    { id: "rotterdam", label: "Rotterdam", color: "#7c72a5", data: [94, 89, 97, 92, 91] },
  ],
};

export const shippingSlaData: OpsGaugeChartData = {
  id: "shipping-sla",
  title: "On-time ship rate",
  labels: chartLabels,
  subtitle: "Current month against a 95% service target",
  value: 93.8,
  valueMin: 0,
  valueMax: 100,
  valueFormat: "percent",
  locale: "en-US",
  height: 240,
};

export const netSalesSparklineData: OpsSparklineChartData = {
  id: "net-sales-sparkline",
  title: "Net sales · 12 weeks",
  labels: chartLabels,
  subtitle: "Compact trend for dashboard summaries",
  values: [38400, 41200, 39800, 45100, 47600, 46300, 51200, 53800, 52100, 58600, 61200, 64800],
  valueFormat: "currency",
  currency: "USD",
  locale: "en-US",
  color: "#16836d",
  area: true,
};

export const openOrdersSparklineData: OpsSparklineChartData = {
  id: "open-orders-sparkline",
  title: "Open orders · 12 weeks",
  labels: chartLabels,
  subtitle: "Bar sparkline variant for compact workload comparisons",
  values: [184, 202, 197, 225, 218, 244, 239, 261, 252, 278, 291, 286],
  valueFormat: "number",
  locale: "en-GB",
  color: "#d59a45",
  plotType: "bar",
};

export const categoryRevenueData: OpsCartesianChartData = {
  id: "category-revenue",
  title: "Revenue by product category",
  labels: chartLabels,
  subtitle: "Ranked net revenue · current quarter",
  categories: ["Outerwear & insulation", "Packs & travel gear", "Footwear", "Lighting & power", "Camp kitchen"],
  series: [
    { id: "revenue", label: "Net revenue", data: [486200, 392800, 341500, 216400, 174900], color: "#16836d" },
  ],
  valueFormat: "currency",
  currency: "EUR",
  locale: "en-IE",
  height: 330,
};

export const fulfillmentStagesData: OpsCartesianChartData = {
  id: "fulfillment-stages",
  title: "Orders by fulfillment stage",
  labels: chartLabels,
  subtitle: "Stacked weekly totals reveal workload mix and overall throughput",
  categories: ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6"],
  valueFormat: "number",
  locale: "en-US",
  series: [
    { id: "picked", label: "Picked", data: [120, 138, 146, 159, 172, 185], color: "#16836d", stack: "orders" },
    { id: "packed", label: "Packed", data: [98, 115, 127, 139, 148, 164], color: "#d59a45", stack: "orders" },
    { id: "shipped", label: "Shipped", data: [76, 89, 101, 117, 126, 144], color: "#7c72a5", stack: "orders" },
  ],
};
