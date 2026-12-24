import type {
  OpsCartesianChartData,
  OpsBoxPlotChartData,
  OpsBubbleChartData,
  OpsBulletChartData,
  OpsCalendarHeatmapChartData,
  OpsCandlestickChartData,
  OpsComboChartData,
  OpsDivergingBarChartData,
  OpsDonutChartData,
  OpsFunnelChartData,
  OpsGaugeChartData,
  OpsHeatmapChartData,
  OpsHistogramChartData,
  OpsPieChartData,
  OpsRangeChartData,
  OpsRadarChartData,
  OpsSankeyChartData,
  OpsScatterChartData,
  OpsSparklineChartData,
  OpsTimelineChartData,
  OpsTreemapChartData,
  OpsWaterfallChartData,
} from "@simplishelf/opscards";

const chartLabels = {
  chartAriaTemplate: "{title} chart",
  emptyStateTitle: "No chart data yet",
  emptyStateDescription: "Add categories and values to display this chart.",
  trendAriaTemplate: "{title} trend",
  trendComparisonTemplate: "{change} vs previous",
  breakdownAriaTemplate: "{title} breakdown",
  medianTemplate: "Median {value}",
  outlierTemplate: "Outlier {value}",
  targetTemplate: "Target {value}",
  funnelRetentionTemplate: "{percent}% from prior",
  missingValueLabel: "No value",
  calendarLessLabel: "Less",
  calendarMoreLabel: "More",
  calendarDayCountTemplate: "{count} days",
  rangeObservedTemplate: "Observed {value}",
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

export const orderValueHistogramData: OpsHistogramChartData = {
  id: "order-value-histogram", title: "Order value frequency", subtitle: "Completed orders · last 30 days", labels: chartLabels,
  valueFormat: "number", bins: [
    { label: "$0–50", value: 92 }, { label: "$50–100", value: 268 }, { label: "$100–200", value: 478 },
    { label: "$200–400", value: 391 }, { label: "$400+", value: 123 },
  ],
};

export const deliveryBoxPlotData: OpsBoxPlotChartData = {
  id: "delivery-time-boxplot", title: "Delivery time spread", subtitle: "Transit days by fulfillment center", labels: chartLabels, valueFormat: "number",
  categories: [
    { label: "Austin", summary: { min: 1, firstQuartile: 2, median: 3, thirdQuartile: 4, max: 8, outliers: [9, 11] } },
    { label: "Reno", summary: { min: 1, firstQuartile: 2, median: 2.8, thirdQuartile: 4, max: 7, outliers: [9] }, color: "#5689b6" },
    { label: "Toronto", summary: { min: 1, firstQuartile: 2.4, median: 3.2, thirdQuartile: 5, max: 10, outliers: [12] }, color: "#d59a45" },
  ],
};

export const netSalesWaterfallData: OpsWaterfallChartData = {
  id: "net-sales-waterfall", title: "Net sales bridge", subtitle: "Month-over-month movement · USD", labels: chartLabels,
  startLabel: "Prior month", startValue: 1240000, steps: [
    { label: "Volume", value: 218000 }, { label: "Price mix", value: 74000 }, { label: "Discounts", value: -42000 },
    { label: "Refunds", value: -19000 }, { label: "New channels", value: 29000 },
  ], endLabel: "Current month", endValue: 1500000, valueFormat: "currency", currency: "USD", locale: "en-US",
};

export const acquisitionFunnelData: OpsFunnelChartData = {
  id: "acquisition-funnel", title: "Lead acquisition funnel", subtitle: "From first touch through closed business", labels: chartLabels,
  stages: [
    { label: "New prospects", value: 18400, detail: "Eligible companies found" }, { label: "Engaged", value: 6240, detail: "Opened or replied" },
    { label: "Qualified", value: 2480, detail: "Sales accepted" }, { label: "Opportunity", value: 860, detail: "Active evaluation" }, { label: "Won", value: 214, detail: "Closed in period" },
  ],
};

export const categoryTreemapData: OpsTreemapChartData = {
  id: "category-treemap", title: "Catalog revenue map", subtitle: "Relative category contribution · current quarter", labels: chartLabels, valueFormat: "currency", currency: "USD", locale: "en-US",
  items: [
    { label: "Outerwear", value: 486200, group: "Apparel", color: "#16836d" }, { label: "Packs", value: 392800, group: "Equipment", color: "#5689b6" },
    { label: "Footwear", value: 341500, group: "Apparel", color: "#7c72a5" }, { label: "Lighting", value: 216400, group: "Equipment", color: "#d59a45" },
    { label: "Camp kitchen", value: 174900, group: "Equipment", color: "#659281" }, { label: "Accessories", value: 121800, group: "Apparel", color: "#b56359" },
    { label: "Hydration", value: 89400, group: "Equipment", color: "#839760" },
  ],
};

export const warehouseHeatmapData: OpsHeatmapChartData = {
  id: "warehouse-heatmap", title: "Warehouse service matrix", subtitle: "Percent within operating target", labels: chartLabels, min: 70, max: 100, valueFormat: "percent",
  columns: ["Pick", "Pack", "Dispatch", "Inventory", "Returns"], rows: [
    { label: "Austin", values: [98.8, 97.2, 99.1, 96.8, 91.4] }, { label: "Reno", values: [96.1, 98.4, 97.6, 94.8, 89.2] },
    { label: "Toronto", values: [97.3, 96.4, 95.9, 98.1, 93.7] }, { label: "Rotterdam", values: [94.8, 97.1, 98.6, 95.2, 90.6] },
  ],
};

export const dailyActivityCalendarData: OpsCalendarHeatmapChartData = {
  id: "daily-activity-calendar", title: "Daily order activity", subtitle: "Recent activity by calendar day", labels: chartLabels,
  days: Array.from({ length: 56 }, (_, index) => ({ date: new Date(Date.UTC(2026, 9, 5 + index)).toISOString().slice(0, 10), value: Math.max(0, Math.round(18 + 23 * Math.sin(index * 1.7) + ((index * 19) % 28))) })),
};

export const marketCandlestickData: OpsCandlestickChartData = {
  id: "market-candlestick", title: "Daily sales index", subtitle: "Open, high, low, and close · 12 sessions", labels: chartLabels, valueFormat: "currency", currency: "USD", locale: "en-US",
  points: [
    { label: "1", open: 82, high: 88, low: 80, close: 86 }, { label: "2", open: 86, high: 91, low: 84, close: 89 },
    { label: "3", open: 89, high: 90, low: 81, close: 83 }, { label: "4", open: 83, high: 87, low: 78, close: 85 },
    { label: "5", open: 85, high: 93, low: 84, close: 92 }, { label: "6", open: 92, high: 97, low: 89, close: 94 },
    { label: "7", open: 94, high: 96, low: 87, close: 89 }, { label: "8", open: 89, high: 92, low: 85, close: 91 },
    { label: "9", open: 91, high: 99, low: 90, close: 97 }, { label: "10", open: 97, high: 101, low: 92, close: 94 },
    { label: "11", open: 94, high: 98, low: 91, close: 96 }, { label: "12", open: 96, high: 103, low: 95, close: 101 },
  ],
};

export const warehouseBulletData: OpsBulletChartData = {
  id: "warehouse-bullet", title: "Fulfillment targets", subtitle: "Actual versus target by facility", labels: chartLabels, max: 100, valueFormat: "percent",
  items: [
    { label: "On-time dispatch", value: 98.7, target: 97, ranges: [{ from: 0, to: 85, color: "#f2dfdd" }, { from: 85, to: 95, color: "#f4ecd8" }, { from: 95, to: 100, color: "#e1eee5" }], detail: "Rolling 30-day service level" },
    { label: "Pick accuracy", value: 96.4, target: 98, ranges: [{ from: 0, to: 90 }, { from: 90, to: 97 }, { from: 97, to: 100 }] },
    { label: "Inventory match", value: 94.2, target: 95, ranges: [{ from: 0, to: 80 }, { from: 80, to: 92 }, { from: 92, to: 100 }] },
  ],
};

export const launchTimelineData: OpsTimelineChartData = {
  id: "launch-timeline", title: "Holiday launch plan", subtitle: "Schedule across teams · normalized project timeline", labels: chartLabels, startLabel: "Oct 1", endLabel: "Dec 31",
  lanes: [
    { label: "Merchandising", items: [{ label: "Assortment", start: 4, end: 42 }, { label: "Content review", start: 48, end: 72 }] },
    { label: "Warehouse", items: [{ label: "Capacity plan", start: 12, end: 46 }, { label: "Seasonal stock-in", start: 53, end: 91, color: "#5689b6" }] },
    { label: "Marketing", items: [{ label: "Campaign", start: 39, end: 94, color: "#d59a45" }] },
    { label: "Customer care", items: [{ label: "Training", start: 60, end: 83, color: "#7c72a5" }] },
  ],
};

export const fulfillmentSankeyData: OpsSankeyChartData = {
  id: "fulfillment-sankey", title: "Order fulfillment flow", subtitle: "Order volume between processing stages", labels: chartLabels, valueFormat: "number",
  nodes: [
    { id: "store", label: "Storefront", stage: 0 }, { id: "market", label: "Marketplace", stage: 0, color: "#5689b6" },
    { id: "pick", label: "Ready to pick", stage: 1 }, { id: "cancel", label: "Cancelled", stage: 1, color: "#b56359" },
    { id: "pack", label: "Packed", stage: 2 }, { id: "hold", label: "Exception hold", stage: 2, color: "#d59a45" },
    { id: "delivered", label: "Delivered", stage: 3 }, { id: "return", label: "Returned", stage: 3, color: "#7c72a5" },
  ],
  links: [
    { source: "store", target: "pick", value: 720 }, { source: "store", target: "cancel", value: 42 }, { source: "market", target: "pick", value: 388 },
    { source: "pick", target: "pack", value: 1016 }, { source: "pick", target: "hold", value: 92 }, { source: "pack", target: "delivered", value: 941 },
    { source: "pack", target: "return", value: 75 },
  ],
};

export const inventoryBubbleData: OpsBubbleChartData = {
  id: "inventory-bubble", title: "Inventory coverage map", subtitle: "Bubble size represents units on hand", labels: chartLabels,
  xAxisLabel: "Days of cover", yAxisLabel: "Weekly demand", sizeLabel: "Units on hand", xValueFormat: "number", yValueFormat: "number", height: 310,
  points: [
    { label: "Outerwear", x: 26, y: 82, size: 4600 }, { label: "Packs", x: 41, y: 61, size: 3150, color: "#5689b6" },
    { label: "Footwear", x: 18, y: 74, size: 5200, color: "#d59a45" }, { label: "Lighting", x: 54, y: 36, size: 1800, color: "#7c72a5" },
    { label: "Hydration", x: 33, y: 48, size: 2700, color: "#b56359" }, { label: "Accessories", x: 62, y: 29, size: 2200 },
  ],
};

export const salesAndSlaComboData: OpsComboChartData = {
  id: "sales-sla-combo", title: "Sales volume and service", subtitle: "Weekly net sales with dispatch rate overlay", labels: chartLabels, valueFormat: "number",
  lineAxis: { min: 90, max: 100, label: "Dispatch rate" },
  categories: ["W1", "W2", "W3", "W4", "W5", "W6"],
  bars: [{ label: "Net sales ($K)", values: [48, 53, 51, 61, 68, 74], color: "#16836d" }],
  lines: [{ label: "On-time dispatch (%)", values: [95, 96, 94, 98, 97, 99], color: "#d59a45", valueFormat: "percent" }],
};

export const netVarianceData: OpsDivergingBarChartData = {
  id: "net-variance", title: "Sales plan variance", subtitle: "Actual less plan · USD thousands", labels: chartLabels, valueFormat: "currency", currency: "USD", locale: "en-US",
  items: [
    { label: "Outerwear", value: 42, detail: "Faster seasonal demand" }, { label: "Footwear", value: 18 }, { label: "Packs", value: -12, detail: "Supplier delay" },
    { label: "Lighting", value: -7 }, { label: "Camp kitchen", value: 5 },
  ],
};

export const demandRangeData: OpsRangeChartData = {
  id: "demand-range", title: "Demand forecast interval", subtitle: "Expected unit demand and observed values", labels: chartLabels,
  points: [
    { label: "Outerwear", low: 370, high: 520, value: 486 }, { label: "Packs", low: 290, high: 430, value: 392, color: "#5689b6" },
    { label: "Footwear", low: 320, high: 510, value: 451, color: "#d59a45" }, { label: "Lighting", low: 140, high: 260, value: 218, color: "#7c72a5" },
  ],
};
