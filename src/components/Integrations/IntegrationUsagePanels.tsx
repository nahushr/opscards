import {
  IntegrationUsageCard,
  type IntegrationUsageData,
} from "./IntegrationUsageCard";
import { Sms, TrendingUp } from "../Primitives";

type ProviderUsageBase = {
  available?: boolean;
  message?: string | null;
};

type ApifyUsage = ProviderUsageBase & {
  maxMonthlyUsageUsd?: number | null;
  currentMonthlyUsageUsd?: number | null;
  remainingMonthlyUsageUsd?: number | null;
  activePlanName?: string | null;
  cycleEndAt?: string | null;
  monthlyUsageCycleEnd?: string | null;
};

type BrevoUsage = ProviderUsageBase & {
  remainingCredits?: number | null;
  usedCredits?: number | null;
  totalCredits?: number | null;
  planName?: string | null;
  planType?: string | null;
  cycleEndAt?: string | null;
  resetAt?: string | null;
};

type PingramUsage = ProviderUsageBase & {
  smsCap?: number | null;
  smsUsed?: number | null;
  smsRemaining?: number | null;
  billingCycleEndAt?: string | null;
};

interface ProviderUsagePanelProps<TUsage> {
  usage: TUsage | null;
  loading: boolean;
  onRefresh: () => void;
}

const money = (value?: number | null): string =>
  value == null
    ? "—"
    : value.toLocaleString(undefined, {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

const number = (value?: number | null): string =>
  value == null ? "—" : value.toLocaleString();

const date = (value?: string | null, provider = "provider"): string => {
  if (!value) return `Not provided by ${provider}`;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? `Not provided by ${provider}`
    : parsed.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};

const percentageRemaining = (remaining?: number | null, total?: number | null) =>
  remaining == null || total == null || total <= 0
    ? null
    : Math.min(100, Math.max(0, (remaining / total) * 100));

const usageDetails = (...details: Array<[string, string | undefined]>): IntegrationUsageData["details"] =>
  details
    .filter((entry): entry is [string, string] => Boolean(entry[1]))
    .map(([label, value]) => ({ label, value }));

export function ApifyUsagePanel({
  usage,
  loading,
  onRefresh,
}: ProviderUsagePanelProps<ApifyUsage>): JSX.Element {
  const maximum = usage?.maxMonthlyUsageUsd;
  const current = usage?.currentMonthlyUsageUsd;
  const remaining = usage?.remainingMonthlyUsageUsd;
  const cardUsage: IntegrationUsageData | null = usage
    ? {
        available: usage.available,
        value: remaining ?? null,
        valueLabel: "remaining monthly usage",
        summary:
          maximum != null && current != null
            ? `${money(current)} used of ${money(maximum)}`
            : undefined,
        remainingPercent: percentageRemaining(remaining, maximum),
        details: usageDetails(
          ["Plan", usage.activePlanName ?? undefined],
          ["Cycle ends", usage.cycleEndAt ?? usage.monthlyUsageCycleEnd
            ? date(usage.cycleEndAt ?? usage.monthlyUsageCycleEnd, "Apify")
            : undefined],
        ),
        message: usage.message,
      }
    : null;

  return (
    <IntegrationUsageCard
      title="Apify monthly credit"
      description="Remaining monthly usage allowance in USD"
      icon={<TrendingUp fontSize="small" />}
      usage={cardUsage}
      loading={loading}
      emptyMessage="Save an active Apify API token above to inspect your monthly credit."
      refreshLabel="Refresh Apify usage"
      onRefresh={onRefresh}
      className="settings-panel__usage-panel"
      data-testid="apify-usage-panel"
    />
  );
}

export function BrevoUsagePanel({
  usage,
  loading,
  onRefresh,
}: ProviderUsagePanelProps<BrevoUsage>): JSX.Element {
  const remaining = usage?.remainingCredits;
  const total = usage?.totalCredits;
  const used = usage?.usedCredits ?? (total != null && remaining != null ? total - remaining : null);
  const cardUsage: IntegrationUsageData | null = usage
    ? {
        available: usage.available,
        value: remaining ?? null,
        valueLabel: "credits remaining",
        summary:
          total != null && used != null
            ? `${number(used)} used of ${number(total)}`
            : undefined,
        remainingPercent: percentageRemaining(remaining, total),
        details: usageDetails(
          ["Plan", usage.planName ?? usage.planType ?? undefined],
          ["Reset", usage.resetAt ?? usage.cycleEndAt
            ? date(usage.resetAt ?? usage.cycleEndAt, "Brevo")
            : undefined],
        ),
        message: usage.message,
      }
    : null;

  return (
    <IntegrationUsageCard
      title="Brevo email balance"
      description="Remaining transactional emails for the current plan cycle"
      icon={<TrendingUp fontSize="small" />}
      usage={cardUsage}
      loading={loading}
      emptyMessage="Save an active Brevo API key above to inspect remaining email credits."
      refreshLabel="Refresh Brevo usage"
      onRefresh={onRefresh}
      className="settings-panel__usage-panel"
      data-testid="brevo-usage-panel"
    />
  );
}

export function PingramUsagePanel({
  usage,
  loading,
  onRefresh,
}: ProviderUsagePanelProps<PingramUsage>): JSX.Element {
  const cap = usage?.smsCap;
  const used = usage?.smsUsed;
  const remaining = usage?.smsRemaining;
  const cardUsage: IntegrationUsageData | null = usage
    ? {
        available: usage.available,
        value: remaining ?? null,
        valueLabel: "SMS remaining",
        summary:
          cap != null && used != null
            ? `${number(used)} sent of ${number(cap)}`
            : undefined,
        remainingPercent: percentageRemaining(remaining, cap),
        details: usageDetails(
          ["Usage", used == null ? undefined : `${number(used)} SMS sent`],
          ["Billing cycle ends", usage.billingCycleEndAt
            ? date(usage.billingCycleEndAt, "Pingram")
            : undefined],
        ),
        message: usage.message,
      }
    : null;

  return (
    <IntegrationUsageCard
      title="Pingram SMS monthly usage"
      description="Current cycle SMS delivery against account cap"
      icon={<Sms fontSize="small" />}
      usage={cardUsage}
      loading={loading}
      emptyMessage="Save an active Pingram API token above to inspect your SMS usage and cap."
      refreshLabel="Refresh Pingram usage"
      onRefresh={onRefresh}
      className="settings-panel__usage-panel"
      data-testid="pingram-usage-panel"
    />
  );
}
