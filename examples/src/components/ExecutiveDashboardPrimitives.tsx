import type { ReactNode } from "react";
import AnalyticsOutlinedIcon from "@mui/icons-material/AnalyticsOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import LeaderboardOutlinedIcon from "@mui/icons-material/LeaderboardOutlined";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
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
  OpsBarChartCard,
  OpsComboChartCard,
  OpsDonutChartCard,
  OpsHorizontalBarChartCard,
  OpsPieChartCard,
  OpsTreemapChartCard,
  ProductDetailsCard,
  type MetricAlertCardData,
  type MetricBreakdownCardData,
  type MetricCardData,
  type MetricComparisonCardData,
  type MetricGaugeCardData,
  type MetricGoalCardData,
  type MetricHealthCardData,
  type MetricLeaderboardCardData,
  type MetricScorecardData,
  type OpsCartesianChartData,
  type OpsComboChartData,
  type OpsChartLabels,
  type OpsDonutChartData,
  type OpsPieChartData,
  type OpsTreemapChartData,
} from "@simplishelf/opscards";

export const EXEC_PALETTE = [
  "#17563d",
  "#267355",
  "#35906c",
  "#4ca984",
  "#70bfa0",
  "#96d4bb",
  "#2b6cb0",
  "#d97706",
];

export function makeExecChartLabels(title: string): OpsChartLabels {
  return {
    chartAriaTemplate: `${title} chart`,
    emptyStateTitle: "No data available",
    emptyStateDescription: "No records match the current scope.",
    trendAriaTemplate: "Trend for {label}",
    trendComparisonTemplate: "vs prior period",
    breakdownAriaTemplate: `${title} breakdown`,
    targetTemplate: "Target: {target}",
  };
}

export function formatShortUsd(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1)}K`;
  return `${sign}$${Math.round(abs)}`;
}

export interface ExecutiveDashboardConfig {
  id: string;
  headlineTitle: string;
  headlineSubtitle: string;
  kpis: MetricCardData[];
  governanceTitle?: string;
  governanceSubtitle?: string;
  health?: MetricHealthCardData;
  scorecard?: MetricScorecardData;
  alerts?: MetricAlertCardData;
  leadersTitle?: string;
  leadersSubtitle?: string;
  leaderboards?: MetricLeaderboardCardData[];
  chartsTitle?: string;
  chartsSubtitle?: string;
  barCharts?: OpsCartesianChartData[];
  comboCharts?: OpsComboChartData[];
  horizontalBarCharts?: OpsCartesianChartData[];
  donutCharts?: OpsDonutChartData[];
  pieCharts?: OpsPieChartData[];
  treemapChart?: OpsTreemapChartData;
  breakdownTitle?: string;
  breakdownSubtitle?: string;
  breakdowns?: MetricBreakdownCardData[];
  comparison?: MetricComparisonCardData;
  gauge?: MetricGaugeCardData;
  goal?: MetricGoalCardData;
}

export function ExecutiveDashboardView({ config }: Readonly<{ config: ExecutiveDashboardConfig }>): JSX.Element {
  const hasGovernance = Boolean(config.health || config.scorecard || config.alerts);
  const hasLeaders = Boolean(config.leaderboards && config.leaderboards.length > 0);
  const hasCharts = Boolean(
    (config.barCharts && config.barCharts.length > 0) ||
      (config.comboCharts && config.comboCharts.length > 0) ||
      (config.horizontalBarCharts && config.horizontalBarCharts.length > 0) ||
      (config.donutCharts && config.donutCharts.length > 0) ||
      (config.pieCharts && config.pieCharts.length > 0) ||
      config.treemapChart,
  );
  const hasBreakdown = Boolean(
    (config.breakdowns && config.breakdowns.length > 0) || config.comparison || config.gauge || config.goal,
  );

  return (
    <div style={{ display: "grid", gap: 20, width: "100%", minWidth: 0 }}>
      <ProductDetailsCard
        testId={`${config.id}-kpis`}
        title={config.headlineTitle}
        subtitle={config.headlineSubtitle}
        icon={<AnalyticsOutlinedIcon />}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
            gap: 16,
            width: "100%",
          }}
        >
          {config.kpis.map((kpi) => (
            <MetricCard key={kpi.id ?? kpi.label} data={kpi} />
          ))}
        </div>
      </ProductDetailsCard>

      {hasGovernance && (
        <ProductDetailsCard
          testId={`${config.id}-governance`}
          title={config.governanceTitle ?? "Health, Benchmarks & Exception Alerts"}
          subtitle={config.governanceSubtitle ?? "Track operational health against guardrails and highlight exceptions."}
          icon={<ShieldOutlinedIcon />}
        >
          <div style={{ display: "grid", gap: 16, width: "100%" }}>
            {(config.health || config.scorecard) && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 400px), 1fr))",
                  gap: 16,
                  width: "100%",
                  alignItems: "stretch",
                }}
              >
                {config.health && <MetricHealthCard data={config.health} />}
                {config.scorecard && <MetricScorecardCard data={config.scorecard} />}
              </div>
            )}
            {config.alerts && <MetricAlertCard data={config.alerts} />}
          </div>
        </ProductDetailsCard>
      )}

      {hasLeaders && (
        <ProductDetailsCard
          testId={`${config.id}-leaders`}
          title={config.leadersTitle ?? "Top & Bottom Performers"}
          subtitle={config.leadersSubtitle ?? "Decision-ready rankings highlighting concentration, top drivers, and laggards."}
          icon={<LeaderboardOutlinedIcon />}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))",
              gap: 16,
              width: "100%",
              alignItems: "stretch",
            }}
          >
            {config.leaderboards!.map((lb) => (
              <MetricLeaderboardCard key={lb.id ?? lb.title} data={lb} />
            ))}
          </div>
        </ProductDetailsCard>
      )}

      {hasCharts && (
        <ProductDetailsCard
          testId={`${config.id}-charts`}
          title={config.chartsTitle ?? "Distribution & Geographic Breakdown"}
          subtitle={config.chartsSubtitle ?? "Visual mix across segments, states, statuses, and operational dimensions."}
          icon={<AccountBalanceOutlinedIcon />}
        >
          <div style={{ display: "grid", gap: 16, width: "100%" }}>
            {config.treemapChart && <OpsTreemapChartCard data={config.treemapChart} />}
            {config.comboCharts && config.comboCharts.length > 0 && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
                  gap: 16,
                  width: "100%",
                }}
              >
                {config.comboCharts.map((chart) => (
                  <OpsComboChartCard key={chart.id ?? chart.title} data={chart} />
                ))}
              </div>
            )}
            {config.barCharts?.map((bc) => (
              <OpsBarChartCard key={bc.id ?? bc.title} data={bc} />
            ))}
            {config.horizontalBarCharts && config.horizontalBarCharts.length > 0 && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 400px), 1fr))",
                  gap: 16,
                  width: "100%",
                }}
              >
                {config.horizontalBarCharts.map((hc) => (
                  <OpsHorizontalBarChartCard key={hc.id ?? hc.title} data={hc} />
                ))}
              </div>
            )}
            {((config.donutCharts && config.donutCharts.length > 0) ||
              (config.pieCharts && config.pieCharts.length > 0)) && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
                  gap: 16,
                  width: "100%",
                }}
              >
                {config.donutCharts?.map((dc) => (
                  <OpsDonutChartCard key={dc.id ?? dc.title} data={dc} />
                ))}
                {config.pieCharts?.map((pc) => (
                  <OpsPieChartCard key={pc.id ?? pc.title} data={pc} />
                ))}
              </div>
            )}
          </div>
        </ProductDetailsCard>
      )}

      {hasBreakdown && (
        <ProductDetailsCard
          testId={`${config.id}-breakdown`}
          title={config.breakdownTitle ?? "Mix, Targets & Comparisons"}
          subtitle={config.breakdownSubtitle ?? "Detailed share analysis and goal attainment for strategic planning."}
          icon={<PublicOutlinedIcon />}
        >
          <div style={{ display: "grid", gap: 16, width: "100%" }}>
            {config.breakdowns && config.breakdowns.length > 0 && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 380px), 1fr))",
                  gap: 16,
                  width: "100%",
                }}
              >
                {config.breakdowns.map((bd) => (
                  <MetricBreakdownCard key={bd.id ?? bd.title} data={bd} />
                ))}
              </div>
            )}
            {config.comparison && <MetricComparisonCard data={config.comparison} />}
            {(config.gauge || config.goal) && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
                  gap: 16,
                  width: "100%",
                }}
              >
                {config.gauge && <MetricGaugeCard data={config.gauge} />}
                {config.goal && <MetricGoalCard data={config.goal} />}
              </div>
            )}
          </div>
        </ProductDetailsCard>
      )}
    </div>
  );
}
