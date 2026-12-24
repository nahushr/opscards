import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import type { CountryStateCityQuota } from "../../integrations/countryStateCityService";
import { IntegrationUsageCard, type IntegrationUsageData } from "./IntegrationUsageCard";

export interface CountryStateCityUsagePanelProps {
  quota: CountryStateCityQuota | null;
  cachedEntries?: number;
  loading?: boolean;
  onRefresh?: () => void;
  title?: string;
  description?: string;
}

/** OpsCards usage panel displaying CountryStateCity API daily/monthly quota and cache stats. */
export function CountryStateCityUsagePanel({
  quota,
  cachedEntries = 0,
  loading = false,
  onRefresh,
  title = "CountryStateCity API quota",
  description = "Responses are cached for 7 days in memory and localStorage to protect your daily request limit.",
}: Readonly<CountryStateCityUsagePanelProps>): JSX.Element {
  const dailyLimit = quota?.dailyLimit ?? 100;
  const dailyUsed = quota?.dailyUsed ?? 0;
  const dailyRemaining = quota?.available ? Math.max(0, dailyLimit - dailyUsed) : null;
  const remainingPercent = dailyRemaining == null || dailyLimit <= 0
    ? null
    : Math.min(100, Math.max(0, Math.round((dailyRemaining / dailyLimit) * 100)));

  const usage: IntegrationUsageData | null = quota
    ? {
        available: quota.available,
        value: dailyRemaining,
        valueLabel: "daily requests remaining",
        summary: quota.available ? `${dailyUsed.toLocaleString()} used of ${dailyLimit.toLocaleString()} today` : undefined,
        remainingPercent,
        message: quota.message,
        details: [
          ...(quota.plan ? [{ label: "Plan", value: quota.plan }] : []),
          ...(quota.monthlyUsed != null && quota.monthlyLimit != null
            ? [{ label: "Monthly", value: `${quota.monthlyUsed.toLocaleString()} / ${quota.monthlyLimit.toLocaleString()}` }]
            : []),
          { label: "Cached entries", value: cachedEntries.toLocaleString() },
          ...(quota.dataVersion ? [{ label: "Dataset", value: quota.dataVersion }] : []),
        ],
      }
    : null;

  return (
    <IntegrationUsageCard
      title={title}
      description={description}
      icon={<PublicOutlinedIcon fontSize="small" />}
      usage={usage}
      loading={loading}
      emptyMessage="Click Load countries or select a state/city to fetch and cache data. Quota updates automatically after each uncached request."
      unavailableMessage={quota?.message || "Quota updates automatically after the first uncached API request (100 req/day community limit)."}
      emptyValue="—"
      loadingAriaLabelTemplate="Loading {title}"
      refreshLabel="Refresh CountryStateCity quota"
      remainingAriaLabelTemplate="{percent}% remaining"
      onRefresh={onRefresh}
    />
  );
}

export default CountryStateCityUsagePanel;
