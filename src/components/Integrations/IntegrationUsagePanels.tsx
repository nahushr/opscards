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

export interface ProviderUsagePanelLabels {
  title: string;
  description: string;
  valueLabel: string;
  emptyMessage: string;
  refreshLabel: string;
  providerName: string;
  unavailableDateTemplate: string;
  unavailableMessage: string;
  emptyValue: string;
  loadingAriaLabelTemplate: string;
  remainingAriaLabelTemplate: string;
  currencyCode: string;
  locale?: string;
  planLabel: string;
  cycleEndLabel: string;
  resetLabel: string;
  usageLabel: string;
  smsUnitLabel: string;
  sentSummaryTemplate: string;
  sentDetailTemplate: string;
  usedOfTotalTemplate: string;
}

interface ProviderUsagePanelProps<TUsage> {
  usage: TUsage | null;
  loading: boolean;
  onRefresh: () => void;
  labels: ProviderUsagePanelLabels;
}

const money = (value: number | null | undefined, currencyCode: string, emptyValue: string, locale?: string): string =>
  value == null
    ? emptyValue
    : value.toLocaleString(locale, {
        style: "currency",
        currency: currencyCode,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

const number = (value: number | null | undefined, emptyValue: string, locale?: string): string =>
  value == null ? emptyValue : value.toLocaleString(locale);

const date = (value: string | null | undefined, labels: ProviderUsagePanelLabels): string => {
  if (!value) return labels.unavailableDateTemplate.replace("{provider}", labels.providerName);
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? labels.unavailableDateTemplate.replace("{provider}", labels.providerName)
    : parsed.toLocaleString(labels.locale, { dateStyle: "medium", timeStyle: "short" });
};

const fill = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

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
  labels,
}: ProviderUsagePanelProps<ApifyUsage>): JSX.Element {
  const maximum = usage?.maxMonthlyUsageUsd;
  const current = usage?.currentMonthlyUsageUsd;
  const remaining = usage?.remainingMonthlyUsageUsd;
  const cardUsage: IntegrationUsageData | null = usage
    ? {
        available: usage.available,
        value: remaining ?? null,
        valueLabel: labels.valueLabel,
        summary:
          maximum != null && current != null
            ? fill(labels.usedOfTotalTemplate, {
              used: money(current, labels.currencyCode, labels.emptyValue, labels.locale),
              total: money(maximum, labels.currencyCode, labels.emptyValue, labels.locale),
            })
            : undefined,
        remainingPercent: percentageRemaining(remaining, maximum),
        details: usageDetails(
          [labels.planLabel, usage.activePlanName ?? undefined],
          [labels.cycleEndLabel, usage.cycleEndAt ?? usage.monthlyUsageCycleEnd
            ? date(usage.cycleEndAt ?? usage.monthlyUsageCycleEnd, labels)
            : undefined],
        ),
        message: usage.message,
      }
    : null;

  return (
    <IntegrationUsageCard
      title={labels.title}
      description={labels.description}
      icon={<TrendingUp fontSize="small" />}
      usage={cardUsage}
      loading={loading}
      emptyMessage={labels.emptyMessage}
      unavailableMessage={labels.unavailableMessage}
      emptyValue={labels.emptyValue}
      loadingAriaLabelTemplate={labels.loadingAriaLabelTemplate}
      refreshLabel={labels.refreshLabel}
      remainingAriaLabelTemplate={labels.remainingAriaLabelTemplate}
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
  labels,
}: ProviderUsagePanelProps<BrevoUsage>): JSX.Element {
  const remaining = usage?.remainingCredits;
  const total = usage?.totalCredits;
  const used = usage?.usedCredits ?? (total != null && remaining != null ? total - remaining : null);
  const cardUsage: IntegrationUsageData | null = usage
    ? {
        available: usage.available,
        value: remaining ?? null,
        valueLabel: labels.valueLabel,
        summary:
          total != null && used != null
            ? fill(labels.usedOfTotalTemplate, { used: number(used, labels.emptyValue, labels.locale), total: number(total, labels.emptyValue, labels.locale) })
            : undefined,
        remainingPercent: percentageRemaining(remaining, total),
        details: usageDetails(
          [labels.planLabel, usage.planName ?? usage.planType ?? undefined],
          [labels.resetLabel, usage.resetAt ?? usage.cycleEndAt
            ? date(usage.resetAt ?? usage.cycleEndAt, labels)
            : undefined],
        ),
        message: usage.message,
      }
    : null;

  return (
    <IntegrationUsageCard
      title={labels.title}
      description={labels.description}
      icon={<TrendingUp fontSize="small" />}
      usage={cardUsage}
      loading={loading}
      emptyMessage={labels.emptyMessage}
      unavailableMessage={labels.unavailableMessage}
      emptyValue={labels.emptyValue}
      loadingAriaLabelTemplate={labels.loadingAriaLabelTemplate}
      refreshLabel={labels.refreshLabel}
      remainingAriaLabelTemplate={labels.remainingAriaLabelTemplate}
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
  labels,
}: ProviderUsagePanelProps<PingramUsage>): JSX.Element {
  const cap = usage?.smsCap;
  const used = usage?.smsUsed;
  const remaining = usage?.smsRemaining;
  const cardUsage: IntegrationUsageData | null = usage
    ? {
        available: usage.available,
        value: remaining ?? null,
        valueLabel: labels.valueLabel,
        summary:
          cap != null && used != null
            ? fill(labels.sentSummaryTemplate, {
              sent: number(used, labels.emptyValue, labels.locale),
              total: number(cap, labels.emptyValue, labels.locale),
              unit: labels.smsUnitLabel,
            })
            : undefined,
        remainingPercent: percentageRemaining(remaining, cap),
        details: usageDetails(
          [labels.usageLabel, used == null ? undefined : fill(labels.sentDetailTemplate, {
            sent: number(used, labels.emptyValue, labels.locale),
            unit: labels.smsUnitLabel,
          })],
          [labels.cycleEndLabel, usage.billingCycleEndAt
            ? date(usage.billingCycleEndAt, labels)
            : undefined],
        ),
        message: usage.message,
      }
    : null;

  return (
    <IntegrationUsageCard
      title={labels.title}
      description={labels.description}
      icon={<Sms fontSize="small" />}
      usage={cardUsage}
      loading={loading}
      emptyMessage={labels.emptyMessage}
      unavailableMessage={labels.unavailableMessage}
      emptyValue={labels.emptyValue}
      loadingAriaLabelTemplate={labels.loadingAriaLabelTemplate}
      refreshLabel={labels.refreshLabel}
      remainingAriaLabelTemplate={labels.remainingAriaLabelTemplate}
      onRefresh={onRefresh}
      className="settings-panel__usage-panel"
      data-testid="pingram-usage-panel"
    />
  );
}
