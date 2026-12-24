import type { ReactNode } from "react";
import AnalyticsOutlinedIcon from "@mui/icons-material/AnalyticsOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import HubOutlinedIcon from "@mui/icons-material/HubOutlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import CompareArrowsOutlinedIcon from "@mui/icons-material/CompareArrowsOutlined";
import {
  MetricAlertCard,
  MetricBreakdownCard,
  MetricCard,
  MetricComparisonCard,
  MetricGaugeCard,
  MetricGoalCard,
  MetricHealthCard,
  MetricLeaderboardCard,
  MetricScorecardCard,
  OpsBulletChartCard,
  OpsComboChartCard,
  OpsDonutChartCard,
  OpsHistogramChartCard,
  OpsHorizontalBarChartCard,
  OpsPieChartCard,
  OpsScatterChartCard,
  OpsTreemapChartCard,
  OpsWaterfallChartCard,
  ProductDetailsCard,
} from "@simplishelf/opscards";
import {
  buildProductExecutiveDashboard,
} from "../data/productexecutivedashboard-data";

function DashboardSection({
  testId,
  title,
  description,
  icon,
  children,
}: Readonly<{ testId: string; title: string; description: string; icon: ReactNode; children: ReactNode }>) {
  return (
    <ProductDetailsCard testId={testId} title={title} subtitle={description} icon={icon}>
      <div style={{ display: "grid", gap: 16, width: "100%", minWidth: 0 }}>
        {children}
      </div>
    </ProductDetailsCard>
  );
}

export default function ProductExecutiveDashboardExample(): JSX.Element {
  const dashboard = buildProductExecutiveDashboard();

  return (
    <div
      style={{
        display: "grid",
        gap: 28,
        width: "100%",
        minWidth: 0,
        color: "#142a20",
      }}
    >
      {/* 1. Headline KPIs */}
      <DashboardSection
        testId="exec-dashboard-kpis"
        icon={<AnalyticsOutlinedIcon />}
        title="Headline Portfolio KPIs"
        description="Immediate valuation, inventory depth, markdown exposure, and catalog quality indicators."
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
            gap: 16,
            width: "100%",
          }}
        >
          {dashboard.headlineKpis.map((kpi) => (
            <MetricCard key={kpi.id} data={kpi} />
          ))}
        </div>
      </DashboardSection>

      {/* Product-level decisions from clearly labeled showcase sales/returns signals. */}
      <DashboardSection
        testId="exec-dashboard-product-performance"
        icon={<CompareArrowsOutlinedIcon />}
        title="Product Sales, Returns & Demand Signals"
        description="Illustrative product-level order-line sample for the showcase. Compare best sellers, revenue, return risk, slow movers, and variant demand before deciding where to replenish or investigate."
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
            gap: 16,
            width: "100%",
          }}
        >
          {dashboard.productPerformanceKpis.map((kpi) => (
            <MetricCard key={kpi.id} data={kpi} />
          ))}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
            gap: 16,
            width: "100%",
            alignItems: "stretch",
          }}
        >
          <OpsComboChartCard data={dashboard.salesReturnsTrend} />
          <OpsDonutChartCard data={dashboard.returnReasonDonutChart} />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
            gap: 16,
            width: "100%",
            alignItems: "stretch",
          }}
        >
          <MetricLeaderboardCard data={dashboard.topSellingProducts} />
          <MetricLeaderboardCard data={dashboard.topRevenueProducts} />
          <MetricLeaderboardCard data={dashboard.mostReturnedProducts} />
          <MetricLeaderboardCard data={dashboard.slowestMovingProducts} />
          <MetricLeaderboardCard data={dashboard.topSellingVariants} />
        </div>
      </DashboardSection>

      {/* 3. Strategic Health, Scorecard & Alerts */}
      <DashboardSection
        testId="exec-dashboard-governance"
        icon={<ShieldOutlinedIcon />}
        title="Catalog Health, Targets & Action Alerts"
        description="Track operating guardrails and surface the highest-impact exceptions requiring executive action."
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
            gap: 16,
            width: "100%",
            alignItems: "stretch",
          }}
        >
          <MetricHealthCard data={dashboard.catalogHealth} />
          <MetricScorecardCard data={dashboard.operationsScorecard} />
        </div>
        <div style={{ width: "100%", minWidth: 0 }}>
          <MetricAlertCard data={dashboard.decisionAlerts} />
        </div>
      </DashboardSection>

      {/* 3. Valuation Bridge & Category Economics */}
      <DashboardSection
        testId="exec-dashboard-capital"
        icon={<AccountBalanceOutlinedIcon />}
        title="Category Economics & Valuation Bridge"
        description="See where working capital is tied up, which categories carry steep markdowns, and how gross MSRP bridges to realizable value."
      >
        <div style={{ width: "100%", minWidth: 0 }}>
          <OpsComboChartCard data={dashboard.categoryComboChart} />
        </div>
        <div style={{ width: "100%", minWidth: 0 }}>
          <OpsTreemapChartCard data={dashboard.categoryTreemapChart} />
        </div>
        <div style={{ width: "100%", minWidth: 0 }}>
          <OpsWaterfallChartCard data={dashboard.valuationWaterfallChart} />
        </div>
      </DashboardSection>

      {/* 4. Brand Concentration & Fulfillment Locations */}
      <DashboardSection
        testId="exec-dashboard-concentration"
        icon={<HubOutlinedIcon />}
        title="Brand Exposure & Fulfillment Distribution"
        description="Monitor vendor/brand dependency and verify inventory density across active warehouse hubs."
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
            gap: 16,
            width: "100%",
            alignItems: "stretch",
          }}
        >
          <MetricLeaderboardCard data={dashboard.topBrandsLeaderboard} />
          <OpsHorizontalBarChartCard data={dashboard.topLocationsChart} />
        </div>
      </DashboardSection>

      {/* 5. Pricing Architecture & Condition Mix */}
      <DashboardSection
        testId="exec-dashboard-pricing"
        icon={<SellOutlinedIcon />}
        title="Price Tiers, Positioning & Condition Risk"
        description="Spot over-stocked high-ticket brands and quantify non-new SKU exposure affecting margin and returns."
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
            gap: 16,
            width: "100%",
            alignItems: "stretch",
          }}
        >
          <OpsHistogramChartCard data={dashboard.priceTierHistogram} />
          <OpsScatterChartCard data={dashboard.brandPriceVsUnitsScatter} />
        </div>
        <div style={{ width: "100%", minWidth: 0 }}>
          <OpsDonutChartCard data={dashboard.conditionDonutChart} />
        </div>
      </DashboardSection>

      {/* 6. Supply Chain, Compliance & Realization */}
      <DashboardSection
        testId="exec-dashboard-sourcing"
        icon={<PublicOutlinedIcon />}
        title="Geographic Diversification, Tax Mix & Targets"
        description="Assess country-of-manufacture tariff risk, tax classification mix, and MSRP realization progress."
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
            gap: 16,
            width: "100%",
            alignItems: "stretch",
          }}
        >
          <MetricBreakdownCard data={dashboard.sourcingBreakdown} />
          <OpsPieChartCard data={dashboard.taxCategoryPieChart} />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
            gap: 16,
            width: "100%",
            alignItems: "stretch",
          }}
        >
          <MetricGaugeCard data={dashboard.realizationGauge} />
          <MetricGoalCard data={dashboard.activeCatalogGoal} />
        </div>
      </DashboardSection>

      {/* 7. Procurement & Demand Pipeline */}
      <DashboardSection
        testId="exec-dashboard-commercial"
        icon={<CompareArrowsOutlinedIcon />}
        title="Order Demand vs. PO Replenishment & Plan"
        description="Compare customer order velocity against open supplier replenishment commitments and category plan bands."
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
            gap: 16,
            width: "100%",
            alignItems: "stretch",
          }}
        >
          <MetricComparisonCard data={dashboard.demandVsReplenishment} />
          <OpsBulletChartCard data={dashboard.categoryTargetBullet} />
        </div>
      </DashboardSection>
    </div>
  );
}
