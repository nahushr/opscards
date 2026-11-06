import {
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
} from "@simplishelf/polyform/icons";
import {
  AppAlert,
  AppBox,
  AppLinearProgress,
  AppStack,
  AppTooltip,
  AppTypography,
} from "./admin-ui";
import { IconButton } from "@simplishelf/polyform";

export interface ApifyUsageData {
  available?: boolean;
  maxMonthlyUsageUsd?: number | null;
  currentMonthlyUsageUsd?: number | null;
  remainingMonthlyUsageUsd?: number | null;
  activePlanName?: string | null;
  cycleEndAt?: string | null;
  message?: string | null;
}

export interface ApifyUsagePanelProps {
  usage: ApifyUsageData | null;
  loading: boolean;
  onRefresh: () => void;
}

const formatCurrency = (value: number | null | undefined): string =>
  value == null
    ? "—"
    : value.toLocaleString(undefined, {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

const formatDate = (value: string | null | undefined): string => {
  if (!value) return "Not provided by Apify";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not provided by Apify"
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
};

export const ApifyUsagePanel = ({
  usage,
  loading,
  onRefresh,
}: ApifyUsagePanelProps): JSX.Element => {
  const maximum = usage?.maxMonthlyUsageUsd ?? null;
  const used = usage?.currentMonthlyUsageUsd ?? null;
  const remaining = usage?.remainingMonthlyUsageUsd ?? null;
  const canShowMeter =
    usage?.available === true && maximum != null && used != null;
  const remainingPercent =
    canShowMeter && maximum > 0
      ? Math.min(100, Math.max(0, ((remaining ?? 0) / maximum) * 100))
      : 0;

  return (
    <AppBox
      className="settings-panel__usage-panel"
      data-testid="apify-usage-panel"
    >
      <AppStack direction="row" alignItems="center" justifyContent="space-between">
        <AppStack direction="row" spacing={1} alignItems="center">
          <TrendingUpIcon color="primary" fontSize="small" />
          <AppBox>
            <AppTypography variant="body2" fontWeight={700}>
              Apify monthly credit
            </AppTypography>
            <AppTypography variant="caption" color="text.secondary">
              Remaining monthly usage allowance in USD
            </AppTypography>
          </AppBox>
        </AppStack>
        <AppTooltip title="Refresh Apify usage">
          <span>
            <IconButton
              data-test-id="apify-usage-refresh-button"
              size="small"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh Apify usage"
            >
              <RefreshIcon fontSize="small" />
            </IconButton>
          </span>
        </AppTooltip>
      </AppStack>

      {loading ? (
        <AppLinearProgress className="settings-panel__progress-spaced" />
      ) : !usage ? (
        <AppAlert severity="info" className="settings-panel__compact-alert">
          Save an active Apify API token above to inspect your monthly credit.
        </AppAlert>
      ) : !usage.available ? (
        <AppAlert severity="warning" className="settings-panel__compact-alert">
          {usage.message ||
            "Unable to retrieve Apify usage metrics with the configured credentials."}
        </AppAlert>
      ) : (
        <AppBox>
          <AppStack
            direction="row"
            justifyContent="space-between"
            alignItems="baseline"
            className="settings-panel__meter-heading"
          >
            <AppTypography variant="h6" fontWeight={700}>
              {formatCurrency(remaining)}
              <AppTypography
                component="span"
                variant="body2"
                color="text.secondary"
                sx={{ ml: 0.75 }}
              >
                remaining
              </AppTypography>
            </AppTypography>
            <AppTypography variant="caption" color="text.secondary">
              {formatCurrency(used)} used of {formatCurrency(maximum)}
            </AppTypography>
          </AppStack>
          <AppLinearProgress
            variant="determinate"
            value={remainingPercent}
            color={
              remainingPercent < 15
                ? "error"
                : remainingPercent < 35
                  ? "warning"
                  : "primary"
            }
            className="settings-panel__meter"
          />
          <AppStack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            className="settings-panel__caption-spaced"
          >
            <AppTypography variant="caption" color="text.secondary">
              Plan: {usage.activePlanName || "Not reported"}
            </AppTypography>
            <AppTypography variant="caption" color="text.secondary">
              Cycle ends: {formatDate(usage.cycleEndAt)}
            </AppTypography>
          </AppStack>
        </AppBox>
      )}
    </AppBox>
  );
};

export default ApifyUsagePanel;

