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

export interface BrevoUsageData {
  available?: boolean;
  remainingCredits?: number | null;
  totalCredits?: number | null;
  planName?: string | null;
  cycleEndAt?: string | null;
  message?: string | null;
}

export interface BrevoUsagePanelProps {
  usage: BrevoUsageData | null;
  loading: boolean;
  onRefresh: () => void;
}

const formatNumber = (value: number | null | undefined): string =>
  value == null ? "—" : value.toLocaleString();

const formatResetDate = (value: string | null | undefined): string => {
  if (!value) return "Not provided by Brevo";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not provided by Brevo"
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
};

export const BrevoUsagePanel = ({
  usage,
  loading,
  onRefresh,
}: BrevoUsagePanelProps): JSX.Element => {
  const remaining = usage?.remainingCredits ?? null;
  const total = usage?.totalCredits ?? null;
  const canShowMeter =
    usage?.available === true && total != null && remaining != null;
  const remainingPercent =
    canShowMeter && total > 0
      ? Math.min(100, Math.max(0, ((remaining ?? 0) / total) * 100))
      : 0;

  return (
    <AppBox
      className="settings-panel__usage-panel"
      data-testid="brevo-usage-panel"
    >
      <AppStack direction="row" alignItems="center" justifyContent="space-between">
        <AppStack direction="row" spacing={1} alignItems="center">
          <TrendingUpIcon color="primary" fontSize="small" />
          <AppBox>
            <AppTypography variant="body2" fontWeight={700}>
              Brevo email balance
            </AppTypography>
            <AppTypography variant="caption" color="text.secondary">
              Remaining transactional emails for the current plan cycle
            </AppTypography>
          </AppBox>
        </AppStack>
        <AppTooltip title="Refresh Brevo usage">
          <span>
            <IconButton
              data-test-id="brevo-usage-refresh-button"
              size="small"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh Brevo usage"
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
          Save an active Brevo API key above to inspect remaining email credits.
        </AppAlert>
      ) : !usage.available ? (
        <AppAlert severity="warning" className="settings-panel__compact-alert">
          {usage.message ||
            "Unable to retrieve Brevo usage metrics with the configured credentials."}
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
              {formatNumber(remaining)}
              <AppTypography
                component="span"
                variant="body2"
                color="text.secondary"
                sx={{ ml: 0.75 }}
              >
                credits left
              </AppTypography>
            </AppTypography>
            <AppTypography variant="caption" color="text.secondary">
              {formatNumber(total != null && remaining != null ? total - remaining : null)}{" "}
              used of {formatNumber(total)}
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
              Plan: {usage.planName || "Not reported"}
            </AppTypography>
            <AppTypography variant="caption" color="text.secondary">
              Reset: {formatResetDate(usage.cycleEndAt)}
            </AppTypography>
          </AppStack>
        </AppBox>
      )}
    </AppBox>
  );
};

export default BrevoUsagePanel;

