import type { RegionFormat } from "../../types";

export const responsiveMetrics = (
  isPhone: boolean,
  isTablet: boolean,
  width: number,
) => {
  let mode: "phone" | "tablet" | "desktop" = "desktop";
  if (isPhone) mode = "phone";
  else if (isTablet) mode = "tablet";
  const metrics = {
    phone: {
      pagePadding: 16,
      pageTitleFontSize: 24,
      domainGatePadding: 18,
      domainCardPadding: 22,
      domainTitleFontSize: 25,
      headerVerticalPadding: 12,
      headerDirection: "row" as const,
      headerAlign: "center" as const,
      brandSize: 40,
      brandMarkFontSize: 18,
      storeNameFontSize: 20,
      toolbarVerticalPadding: 16,
      toolbarDirection: "column" as const,
      toolbarAlign: "stretch" as const,
      sortDirection: "row" as const,
      sortAlign: "center" as const,
      sortMinWidth: 0,
      contentDirection: "column" as const,
      contentGap: 14,
      sidebarWidth: "100%" as const,
      sidebarMaxHeight: undefined,
      sidebarPadding: 16,
      productBasis: "100%" as const,
      productMaxWidth: undefined,
      productMinWidth: undefined,
      productImageHeight: 220,
      productBodyPadding: 15,
      modalPadding: 12,
      modalWidth: "100%" as const,
      modalCardPadding: 20,
      formDirection: "column" as const,
      panelWidth: "100%" as const,
      panelPadding: 18,
      footerDirection: "column" as const,
      footerGap: 28,
    },
    tablet: {
      pagePadding: 28,
      pageTitleFontSize: 28,
      domainGatePadding: 32,
      domainCardPadding: 34,
      domainTitleFontSize: 30,
      headerVerticalPadding: 14,
      headerDirection: "row" as const,
      headerAlign: "center" as const,
      brandSize: 44,
      brandMarkFontSize: 20,
      storeNameFontSize: 23,
      toolbarVerticalPadding: 22,
      toolbarDirection: "row" as const,
      toolbarAlign: "flex-end" as const,
      sortDirection: "row" as const,
      sortAlign: "center" as const,
      sortMinWidth: 210,
      contentDirection: "row" as const,
      contentGap: 24,
      sidebarWidth: 280,
      sidebarMaxHeight: "100%" as const,
      sidebarPadding: 20,
      productBasis: "48%" as const,
      productMaxWidth: "49%" as const,
      productMinWidth: undefined,
      productImageHeight: 230,
      productBodyPadding: 18,
      modalPadding: 24,
      modalWidth: 520,
      modalCardPadding: 28,
      formDirection: "row" as const,
      panelWidth: 620,
      panelPadding: 26,
      footerDirection: "row" as const,
      footerGap: 36,
    },
    desktop: {
      pagePadding: 42,
      pageTitleFontSize: 30,
      domainGatePadding: 32,
      domainCardPadding: 34,
      domainTitleFontSize: 30,
      headerVerticalPadding: 14,
      headerDirection: "row" as const,
      headerAlign: "center" as const,
      brandSize: 46,
      brandMarkFontSize: 22,
      storeNameFontSize: 24,
      toolbarVerticalPadding: 24,
      toolbarDirection: "row" as const,
      toolbarAlign: "flex-end" as const,
      sortDirection: "row" as const,
      sortAlign: "center" as const,
      sortMinWidth: 210,
      contentDirection: "row" as const,
      contentGap: 24,
      sidebarWidth: 300,
      sidebarMaxHeight: "100%" as const,
      sidebarPadding: 20,
      productBasis: "31%" as const,
      productMaxWidth: 410,
      productMinWidth: 240,
      productImageHeight: 250,
      productBodyPadding: 18,
      modalPadding: 24,
      modalWidth: 520,
      modalCardPadding: 28,
      formDirection: "row" as const,
      panelWidth: 620,
      panelPadding: 26,
      footerDirection: "row" as const,
      footerGap: 48,
    },
  }[mode];
  return {
    ...metrics,
    isPhone,
    isTablet,
    isDesktop: mode === "desktop",
    signedInMaxWidth: isPhone ? width - 32 : 180,
  };
};

export type Metrics = ReturnType<typeof responsiveMetrics>;

export type MetricTone = "success" | "warning" | "critical" | "info" | "neutral";
export type MetricValueFormat = "number" | "currency" | "percent";

export interface MetricGoalCardData extends RegionFormat {
  id?: string;
  title: string;
  label: string;
  value: number;
  target: number;
  format?: MetricValueFormat;
  currency?: string;
  targetLabel?: string;
  periodLabel?: string;
  detail?: string;
  tone?: MetricTone;
}

export interface MetricBreakdownSegment {
  id?: string;
  label: string;
  value: number;
  color?: string;
  detail?: string;
}

export interface MetricBreakdownCardData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  totalLabel?: string;
  totalValue?: number;
  format?: MetricValueFormat;
  currency?: string;
  segments: MetricBreakdownSegment[];
  detail?: string;
}

export interface MetricFunnelStage {
  id?: string;
  label: string;
  value: number;
  detail?: string;
  color?: string;
}

export interface MetricFunnelCardData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  stages: MetricFunnelStage[];
}

export interface MetricHealthFactor {
  id?: string;
  label: string;
  score: number;
  maxScore?: number;
  detail?: string;
  tone?: MetricTone;
}

export interface MetricHealthCardData {
  id?: string;
  title: string;
  score: number;
  maxScore?: number;
  status: string;
  summary?: string;
  factors: MetricHealthFactor[];
}

export interface MetricLeaderboardItem {
  id?: string;
  label: string;
  value: number;
  change?: number;
  detail?: string;
  color?: string;
}

export interface MetricLeaderboardCardData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  format?: MetricValueFormat;
  currency?: string;
  items: MetricLeaderboardItem[];
}

export interface MetricForecastCardData extends RegionFormat {
  id?: string;
  title: string;
  actualLabel: string;
  forecastLabel: string;
  actualValue: number;
  forecastValue: number;
  lowerBound: number;
  upperBound: number;
  format?: MetricValueFormat;
  currency?: string;
  confidenceLabel?: string;
  periodLabel?: string;
  detail?: string;
}

export interface MetricAlertItem {
  id?: string;
  label: string;
  value: number;
  threshold: number;
  format?: MetricValueFormat;
  currency?: string;
  severity: Exclude<MetricTone, "info" | "neutral">;
  detail?: string;
}

export interface MetricAlertCardData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  format?: MetricValueFormat;
  currency?: string;
  items: MetricAlertItem[];
}

export interface MetricComparisonItem extends RegionFormat {
  id?: string;
  label: string;
  currentValue: number;
  previousValue: number;
  format?: MetricValueFormat;
  currency?: string;
  direction?: "higher-is-better" | "lower-is-better" | "neutral";
  detail?: string;
}

export interface MetricComparisonCardData extends RegionFormat {
  id?: string;
  title: string;
  currentPeriodLabel: string;
  previousPeriodLabel: string;
  items: MetricComparisonItem[];
}

export interface MetricGaugeCardData extends RegionFormat {
  id?: string;
  title: string;
  value: number;
  min?: number;
  max: number;
  format?: MetricValueFormat;
  currency?: string;
  unitLabel?: string;
  status?: string;
  detail?: string;
  thresholds?: { warning?: number; critical?: number; direction?: "higher-is-risky" | "lower-is-risky" };
}

export interface MetricRetentionCohort {
  id?: string;
  label: string;
  values: Array<number | null>;
}

export interface MetricRetentionCardData {
  id?: string;
  title: string;
  subtitle?: string;
  periods: string[];
  cohorts: MetricRetentionCohort[];
  detail?: string;
}

export interface MetricWaterfallStep extends RegionFormat {
  id?: string;
  label: string;
  value: number;
  kind?: "increase" | "decrease" | "total";
  detail?: string;
}

export interface MetricWaterfallCardData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  startLabel?: string;
  startValue: number;
  endLabel?: string;
  endValue?: number;
  format?: MetricValueFormat;
  currency?: string;
  steps: MetricWaterfallStep[];
}

export interface MetricCalendarDay {
  date: string;
  value: number;
  label?: string;
}

export interface MetricCalendarHeatmapCardData {
  id?: string;
  title: string;
  subtitle?: string;
  days: MetricCalendarDay[];
  color?: string;
  emptyColor?: string;
  detail?: string;
}

export interface MetricDistributionBucket {
  id?: string;
  label: string;
  value: number;
}

export interface MetricDistributionCardData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  buckets: MetricDistributionBucket[];
  format?: MetricValueFormat;
  currency?: string;
  median?: number;
  percentile90?: number;
  unitLabel?: string;
  detail?: string;
}

export interface MetricSloCardData extends RegionFormat {
  id?: string;
  title: string;
  serviceLabel: string;
  availability: number;
  objective: number;
  errorBudgetRemaining: number;
  burnRate: number;
  windowLabel: string;
  incidents?: number;
  detail?: string;
}

export interface MetricAnomalyPoint {
  label: string;
  actual: number;
  expected: number;
  lowerBound: number;
  upperBound: number;
}

export interface MetricAnomalyCardData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  points: MetricAnomalyPoint[];
  format?: MetricValueFormat;
  currency?: string;
  anomalyCount?: number;
  detail?: string;
}

export interface MetricScorecardRow extends RegionFormat {
  id?: string;
  label: string;
  value: number;
  target?: number;
  format?: MetricValueFormat;
  currency?: string;
  status?: MetricTone;
  detail?: string;
}

export interface MetricScorecardData extends RegionFormat {
  id?: string;
  title: string;
  subtitle?: string;
  columns?: { value?: string; target?: string; status?: string };
  rows: MetricScorecardRow[];
}

