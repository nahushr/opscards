import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  ApifyUsagePanel,
  BrevoUsagePanel,
  PingramUsagePanel,
  type ProviderUsagePanelLabels,
} from "@simplishelf/opscards";

const providerLabels = (providerName: string, title: string, description: string, valueLabel: string): ProviderUsagePanelLabels => ({
  title,
  description,
  valueLabel,
  emptyMessage: `Connect ${providerName} to load its current balance.`,
  refreshLabel: `Refresh ${providerName} usage`,
  providerName,
  unavailableDateTemplate: "Not reported by {provider}",
  unavailableMessage: `${providerName} usage is temporarily unavailable.`,
  emptyValue: "—",
  loadingAriaLabelTemplate: "Loading {title}",
  remainingAriaLabelTemplate: "{percent}% of the allowance remains",
  currencyCode: "USD",
  locale: "en-US",
  planLabel: "Plan",
  cycleEndLabel: "Cycle ends",
  resetLabel: "Resets",
  usageLabel: "Usage",
  smsUnitLabel: providerName === "Pingram" ? "SMS" : "requests",
  sentSummaryTemplate: "{sent} sent of {total}",
  sentDetailTemplate: "{sent} sent",
  usedOfTotalTemplate: "{used} used of {total}",
});

const apifyLabels = providerLabels(
  "Apify",
  "Apify monthly credits",
  "Monthly actor allowance available to prospect discovery.",
  "monthly credit remaining",
);
const brevoLabels = providerLabels(
  "Brevo",
  "Brevo email credits",
  "Transactional email allowance for this client.",
  "credits remaining",
);
const pingramLabels = providerLabels(
  "Pingram",
  "Pingram SMS allowance",
  "SMS allowance and billing cycle usage for this client.",
  "SMS remaining",
);

const integrationsComponents: ComponentDoc[] = [
  {
    id: "apify-usage-panel",
    name: "ApifyUsagePanel",
    category: "Integrations",
    description: "Apify monthly credit and actor usage card used by the Leads client integration form.",
    tags: ["Apify", "Usage", "Leads", "Credits"],
    props: [
      { name: "usage", type: "ApifyUsage | null", required: true, description: "Monthly maximum, current usage, remaining credit, plan, cycle end, and availability." },
      { name: "loading / onRefresh", type: "boolean / () => void", required: true, description: "Controls the loading state and refresh action." },
      { name: "labels", type: "ProviderUsagePanelLabels", required: true, description: "Provider-specific title, messages, units, and accessibility strings." },
    ],
    code: `import { ApifyUsagePanel, type ProviderUsagePanelLabels } from "@simplishelf/opscards";

const labels: ProviderUsagePanelLabels = ${JSON.stringify(apifyLabels, null, 2)};

export default function ApifyUsagePanelExample() {
  return (
    <ApifyUsagePanel
      labels={labels}
      loading={false}
      usage={{
        available: true,
        maxMonthlyUsageUsd: 5,
        currentMonthlyUsageUsd: 0.23,
        remainingMonthlyUsageUsd: 4.77,
        activePlanName: "Free",
        cycleEndAt: "2027-01-01T00:00:00Z",
      }}
      onRefresh={() => console.log("Refresh Apify usage")}
    />
  );
}`,
    dataSchema: {
      name: "ApifyUsagePanelProps",
      description: "Live monthly credit data for Apify prospect searches.",
      typescriptInterface: `interface ApifyUsage {
  available?: boolean;
  maxMonthlyUsageUsd?: number | null;
  currentMonthlyUsageUsd?: number | null;
  remainingMonthlyUsageUsd?: number | null;
  activePlanName?: string | null;
  cycleEndAt?: string | null;
  message?: string | null;
}`,
      fields: [
        { name: "usage.maxMonthlyUsageUsd / currentMonthlyUsageUsd / remainingMonthlyUsageUsd", type: "number | null", required: false, description: "Monthly allowance, spend to date, and available credit." },
        { name: "usage.activePlanName / cycleEndAt", type: "string | null", required: false, description: "Current plan and allowance cycle end." },
      ],
    },
    render: () => (
      <div style={{ width: "100%", maxWidth: 720 }}>
        <ApifyUsagePanel
          labels={apifyLabels}
          loading={false}
          usage={{ available: true, maxMonthlyUsageUsd: 5, currentMonthlyUsageUsd: 0.23, remainingMonthlyUsageUsd: 4.77, activePlanName: "Free", cycleEndAt: "2027-01-01T00:00:00Z" }}
          onRefresh={() => console.log("Refresh Apify usage")}
        />
      </div>
    ),
  },
  {
    id: "brevo-usage-panel",
    name: "BrevoUsagePanel",
    category: "Integrations",
    description: "Brevo email balance card used by the Leads client integration form.",
    tags: ["Brevo", "Email", "Usage", "Credits"],
    props: [
      { name: "usage", type: "BrevoUsage | null", required: true, description: "Remaining, used, and total email credits with plan and reset details." },
      { name: "loading / onRefresh", type: "boolean / () => void", required: true, description: "Controls the loading state and refresh action." },
      { name: "labels", type: "ProviderUsagePanelLabels", required: true, description: "Provider-specific title, messages, units, and accessibility strings." },
    ],
    code: `import { BrevoUsagePanel, type ProviderUsagePanelLabels } from "@simplishelf/opscards";

const labels: ProviderUsagePanelLabels = ${JSON.stringify(brevoLabels, null, 2)};

export default function BrevoUsagePanelExample() {
  return (
    <BrevoUsagePanel
      labels={labels}
      loading={false}
      usage={{ available: true, totalCredits: 10000, usedCredits: 1250, remainingCredits: 8750, planName: "Business", resetAt: "2027-01-01T00:00:00Z" }}
      onRefresh={() => console.log("Refresh Brevo usage")}
    />
  );
}`,
    dataSchema: {
      name: "BrevoUsagePanelProps",
      description: "Email credit balance and plan details for Brevo.",
      typescriptInterface: `interface BrevoUsage {
  available?: boolean;
  remainingCredits?: number | null;
  usedCredits?: number | null;
  totalCredits?: number | null;
  planName?: string | null;
  planType?: string | null;
  cycleEndAt?: string | null;
  resetAt?: string | null;
  message?: string | null;
}`,
      fields: [
        { name: "usage.remainingCredits / usedCredits / totalCredits", type: "number | null", required: false, description: "Email credit balance for the current plan cycle." },
        { name: "usage.planName / resetAt", type: "string | null", required: false, description: "Plan label and next reset date." },
      ],
    },
    render: () => (
      <div style={{ width: "100%", maxWidth: 720 }}>
        <BrevoUsagePanel
          labels={brevoLabels}
          loading={false}
          usage={{ available: true, totalCredits: 10000, usedCredits: 1250, remainingCredits: 8750, planName: "Business", resetAt: "2027-01-01T00:00:00Z" }}
          onRefresh={() => console.log("Refresh Brevo usage")}
        />
      </div>
    ),
  },
  {
    id: "pingram-usage-panel",
    name: "PingramUsagePanel",
    category: "Integrations",
    description: "Pingram SMS allowance card used by the Leads client integration form.",
    tags: ["Pingram", "SMS", "Usage", "Credits"],
    props: [
      { name: "usage", type: "PingramUsage | null", required: true, description: "SMS cap, sent and remaining counts, and billing cycle end." },
      { name: "loading / onRefresh", type: "boolean / () => void", required: true, description: "Controls the loading state and refresh action." },
      { name: "labels", type: "ProviderUsagePanelLabels", required: true, description: "Provider-specific title, messages, units, and accessibility strings." },
    ],
    code: `import { PingramUsagePanel, type ProviderUsagePanelLabels } from "@simplishelf/opscards";

const labels: ProviderUsagePanelLabels = ${JSON.stringify(pingramLabels, null, 2)};

export default function PingramUsagePanelExample() {
  return (
    <PingramUsagePanel
      labels={labels}
      loading={false}
      usage={{ available: true, smsCap: 500, smsUsed: 82, smsRemaining: 418, billingCycleEndAt: "2027-01-01T00:00:00Z" }}
      onRefresh={() => console.log("Refresh Pingram usage")}
    />
  );
}`,
    dataSchema: {
      name: "PingramUsagePanelProps",
      description: "SMS allowance and billing cycle usage for Pingram.",
      typescriptInterface: `interface PingramUsage {
  available?: boolean;
  smsCap?: number | null;
  smsUsed?: number | null;
  smsRemaining?: number | null;
  billingCycleEndAt?: string | null;
  message?: string | null;
}`,
      fields: [
        { name: "usage.smsCap / smsUsed / smsRemaining", type: "number | null", required: false, description: "SMS allowance, sent count, and remaining messages." },
        { name: "usage.billingCycleEndAt", type: "string | null", required: false, description: "End of the active SMS billing cycle." },
      ],
    },
    render: () => (
      <div style={{ width: "100%", maxWidth: 720 }}>
        <PingramUsagePanel
          labels={pingramLabels}
          loading={false}
          usage={{ available: true, smsCap: 500, smsUsed: 82, smsRemaining: 418, billingCycleEndAt: "2027-01-01T00:00:00Z" }}
          onRefresh={() => console.log("Refresh Pingram usage")}
        />
      </div>
    ),
  },
];

export const integrationsCategory: FeatureGroup = {
  id: "Integrations",
  name: "Integrations & APIs",
  icon: "link",
  badge: `${integrationsComponents.length} Cards`,
  description: "Usage and allowance panels for the Apify, Brevo, and Pingram services used by Leads.",
  components: integrationsComponents,
};
