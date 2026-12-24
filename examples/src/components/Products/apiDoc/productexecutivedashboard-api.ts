import type { ComponentDoc } from "../../../types";

export const productExecutiveDashboardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-executive-dashboard",
  name: "ProductExecutiveDashboard",
  description:
    "Executive product dashboard with catalog economics, health guardrails, inventory and procurement trends, plus clearly labeled demo sales, revenue, return-risk, and variant-demand insights.",
  tags: ["Dashboard", "Executive", "Products", "KPI", "Charts", "Analytics", "Working Capital"],
  props: [
    {
      name: "snapshot",
      type: "ProductExecutiveDashboardSnapshot",
      required: true,
      description: "Catalog and procurement analytics with illustrative product sales and return signals for dashboard decision patterns.",
    },
  ],
  dataSchema: {
    name: "ProductExecutiveDashboardSnapshot",
    description:
      "Aggregated executive snapshot from catalog, variant, stock, order, and purchase-order fixtures. Product-level sales and return values are explicitly illustrative because the showcase order fixture does not include line items or return records.",
    typescriptInterface: `export interface ProductExecutiveDashboardSnapshot {
  scopeSummary: {
    activeProducts: number;
    totalProducts: number;
    deletedProducts: number;
    activeSkus: number;
    deletedSkus: number;
    totalUnits: number;
    grossValue: number;
    netValue: number;
    markdownValue: number;
    avgDiscountPct: number;
    realizationPct: number;
    fragileProducts: number;
    usedDefectsSkus: number;
    refurbishedSkus: number;
    activeLocationCount: number;
  };
  headlineKpis: MetricCardData[];
  productPerformanceKpis: MetricCardData[];
  topSellingProducts: MetricLeaderboardCardData;
  topRevenueProducts: MetricLeaderboardCardData;
  mostReturnedProducts: MetricLeaderboardCardData;
  slowestMovingProducts: MetricLeaderboardCardData;
  topSellingVariants: MetricLeaderboardCardData;
  salesReturnsTrend: OpsComboChartData;
  returnReasonDonutChart: OpsDonutChartData;
  catalogHealth: MetricHealthCardData;
  operationsScorecard: MetricScorecardData;
  decisionAlerts: MetricAlertCardData;
  categoryComboChart: OpsComboChartData;
  categoryTreemapChart: OpsTreemapChartData;
  valuationWaterfallChart: OpsWaterfallChartData;
  topBrandsLeaderboard: MetricLeaderboardCardData;
  topLocationsChart: OpsCartesianChartData;
  priceTierHistogram: OpsHistogramChartData;
  brandPriceVsUnitsScatter: OpsScatterChartData;
  conditionDonutChart: OpsDonutChartData;
  sourcingBreakdown: MetricBreakdownCardData;
  taxCategoryPieChart: OpsPieChartData;
  realizationGauge: MetricGaugeCardData;
  activeCatalogGoal: MetricGoalCardData;
  demandVsReplenishment: MetricComparisonCardData;
  categoryTargetBullet: OpsBulletChartData;
}`,
  },
};
