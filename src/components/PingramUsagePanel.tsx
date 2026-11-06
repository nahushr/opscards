import {
  Refresh as RefreshIcon,
  Sms as SmsIcon,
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

export interface PingramUsageData {
  available?: boolean;
  smsCap?: number | null;
  smsUsed?: number | null;
  smsRemaining?: number | null;
  billingCycleEndAt?: string | null;
  message?: string | null;
}

export interface PingramUsagePanelProps {
  usage: PingramUsageData | null;
  loading: boolean;
  onRefresh: () => void;
}

const formatNumber = (value: number | null | undefined): string =>
  value == null ? "—" : value.toLocaleString();

const formatDate = (value: string | null | undefined): string => {
  if (!value) return "Not provided by Pingram";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not provided by Pingram"
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
};

export const PingramUsagePanel = ({
  usage,
  loading,
  onRefresh,
}: PingramUsagePanelProps): JSX.Element => {
  const cap = usage?.smsCap ?? null;
  const used = usage?.smsUsed ?? null;
  const remaining = usage?.smsRemaining ?? null;
  const canShowMeter = usage?.available === true && cap != null && used != null;
  const remainingPercent =
    canShowMeter && cap > 0
      ? Math.min(100, Math.max(0, ((remaining ?? 0) / cap) * 100))
      : 0;

  return (
    <AppBox
      className="settings-panel__usage-panel"
      data-testid="pingram-usage-panel"
    >
      <AppStack direction="row" alignItems="center" justifyContent="space-between">
        <AppStack direction="row" spacing={1} alignItems="center">
          <SmsIcon color="primary" fontSize="small" />
          <AppBox>
            <AppTypography variant="body2" fontWeight={700}>
              Pingram SMS monthly usage
            </AppTypography>
            <AppTypography variant="caption" color="text.secondary">
              Current cycle SMS delivery against account cap
            </AppTypography>
          </AppBox>
        </AppStack>
        <AppTooltip title="Refresh Pingram usage">
          <span>
            <IconButton
              data-test-id="pingram-usage-refresh-button"
              size="small"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh Pingram usage"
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
          Save an active Pingram API token above to inspect your SMS usage and cap.
        </AppAlert>
      ) : !usage.available ? (
        <AppAlert severity="warning" className="settings-panel__compact-alert">
          {usage.message ||
            "Unable to retrieve Pingram usage metrics with the configured credentials."}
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
                SMS remaining
              </AppTypography>
            </AppTypography>
            <AppTypography variant="caption" color="text.secondary">
              {formatNumber(used)} sent of {formatNumber(cap)}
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
              Usage: {formatNumber(used)} SMS
            </AppTypography>
            <AppTypography variant="caption" color="text.secondary">
              Billing cycle ends: {formatDate(usage.billingCycleEndAt)}
            </AppTypography>
          </AppStack>
        </AppBox>
      )}
    </AppBox>
  );
};

export default PingramUsagePanel;

