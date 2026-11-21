import React from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  Email as EmailIcon,
  IntegrationUsageCard,
  Memory as MemoryIcon,
  Sms as SmsIcon,
  VpnKeyOutlined as VpnKeyOutlinedIcon,
  GroqModelsPanel,
  ProviderSetupGuide,
} from "@simplishelf/opscards";
import { sampleGroqModels, sampleGroqModelsPanelLabels } from "./data";

const usageCardExamples = [
  {
    id: "apify",
    title: "Apify monthly credits",
    description: "Compute allowance for the current billing cycle",
    emptyMessage: "Connect the usage provider to load its current balance.",
    unavailableMessage: "Provider usage is temporarily unavailable.",
    emptyValue: "—",
    loadingAriaLabelTemplate: "Loading {title}",
    refreshLabel: "Refresh Apify monthly credit",
    remainingAriaLabelTemplate: "{percent}% of the quota remains",
    icon: <MemoryIcon fontSize="small" />,
    usage: {
      available: true,
      value: "$107.20",
      valueLabel: "remaining",
      summary: "$42.80 used of $150.00",
      remainingPercent: 71.5,
      details: [
        { label: "Plan", value: "Business Tier" },
        { label: "Cycle ends", value: "Nov 30, 2026" },
      ],
    },
  },
  {
    id: "brevo",
    title: "Brevo email balance",
    description: "Transactional email credits for this plan cycle",
    emptyMessage: "Connect the email provider to load its current balance.",
    unavailableMessage: "Email usage is temporarily unavailable.",
    emptyValue: "—",
    loadingAriaLabelTemplate: "Loading {title}",
    refreshLabel: "Refresh Brevo email balance",
    remainingAriaLabelTemplate: "{percent}% of the quota remains",
    icon: <EmailIcon fontSize="small" />,
    usage: {
      available: true,
      value: "18,400",
      valueLabel: "credits remaining",
      summary: "6,600 used of 25,000",
      remainingPercent: 73.6,
      details: [
        { label: "Plan", value: "Enterprise Transactional" },
        { label: "Resets", value: "Nov 30, 2026" },
      ],
    },
  },
  {
    id: "pingram",
    title: "Pingram SMS balance",
    description: "Messages remaining in the current billing cycle",
    emptyMessage: "Connect the messaging provider to load its current balance.",
    unavailableMessage: "Message usage is temporarily unavailable.",
    emptyValue: "—",
    loadingAriaLabelTemplate: "Loading {title}",
    refreshLabel: "Refresh Pingram SMS balance",
    remainingAriaLabelTemplate: "{percent}% of the quota remains",
    icon: <SmsIcon fontSize="small" />,
    usage: {
      available: true,
      value: "3,760",
      valueLabel: "SMS remaining",
      summary: "1,240 sent of 5,000",
      remainingPercent: 75.2,
      details: [
        { label: "Usage", value: "1,240 SMS sent" },
        { label: "Cycle ends", value: "Nov 30, 2026" },
      ],
    },
  },
];

const providerSetupSteps = [
  {
    title: "Create an API key",
    description: "Generate a restricted secret key with only the permissions this integration needs.",
    link: { label: "Manage API keys", href: "https://dashboard.stripe.com/apikeys" },
  },
  {
    title: "Configure webhooks",
    description: "Register an endpoint so order and payment events arrive in your app.",
    link: { label: "View webhook guide", href: "https://docs.stripe.com/webhooks" },
  },
  {
    title: "Verify the connection",
    description: "Save the credentials and send a test event to confirm the integration is ready.",
  },
];

function buildIntegrationUsageExampleCode(): string {
  const usageCards = usageCardExamples.map(({ icon: _icon, ...card }) => card);
  return `import React from "react";
import { Email as EmailIcon, IntegrationUsageCard, Memory as MemoryIcon, Sms as SmsIcon } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const usageCards = ${JSON.stringify(usageCards, null, 2)};
const usageIcons = {
  apify: <MemoryIcon fontSize="small" />,
  brevo: <EmailIcon fontSize="small" />,
  pingram: <SmsIcon fontSize="small" />,
};

export default function IntegrationUsageExample() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, width: "100%" }}>
      {usageCards.map((card) => (
        <IntegrationUsageCard
          key={card.id}
          title={card.title}
          description={card.description}
          icon={usageIcons[card.id]}
          usage={card.usage}
          emptyMessage={card.emptyMessage}
          unavailableMessage={card.unavailableMessage}
          emptyValue={card.emptyValue}
          loadingAriaLabelTemplate={card.loadingAriaLabelTemplate}
          refreshLabel={card.refreshLabel}
          remainingAriaLabelTemplate={card.remainingAriaLabelTemplate}
          onRefresh={() => console.log("Refreshed " + card.title)}
        />
      ))}
    </div>
  );
}`;
}

export const integrationsComponents: ComponentDoc[] = [
  {
    id: "integration-usage-card",
    name: "IntegrationUsageCard",
    category: "Integrations",
    description: "Provider-neutral usage card for balances, quotas, billing cycles, and refresh actions.",
    tags: ["Integrations", "Usage", "Quota", "Billing"],
    props: [
      { name: "title / description", type: "string", required: true, description: "Provider usage heading and supporting text." },
      { name: "icon", type: "ReactNode", required: false, description: "Provider icon rendered in the green icon tile." },
      { name: "usage", type: "IntegrationUsageData | null", required: true, description: "Availability, remaining value, summary, progress, details, and optional message." },
      { name: "loading", type: "boolean", required: false, default: "false", description: "Shows a loading indicator and disables refresh." },
      { name: "onRefresh", type: "() => void", required: false, description: "Optional usage refresh handler." },
      { name: "emptyMessage / unavailableMessage", type: "string", required: true, description: "Caller-provided messages for empty and unavailable states." },
      { name: "emptyValue / loadingAriaLabelTemplate", type: "string", required: true, description: "Caller-provided missing-value text and loading accessibility template; the template accepts {title}." },
      { name: "refreshLabel", type: "string", required: true, description: "Accessible refresh action name." },
      { name: "remainingAriaLabelTemplate", type: "string", required: true, description: "Progress accessibility template; accepts {percent}." },
    ],
    code: buildIntegrationUsageExampleCode(),
    render: () => (
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, width: "100%" }}>
        {usageCardExamples.map((card) => (
          <IntegrationUsageCard
            key={card.id}
            title={card.title}
            description={card.description}
            icon={card.icon}
            usage={card.usage}
            emptyMessage={card.emptyMessage}
            unavailableMessage={card.unavailableMessage}
            emptyValue={card.emptyValue}
            loadingAriaLabelTemplate={card.loadingAriaLabelTemplate}
            refreshLabel={card.refreshLabel}
            remainingAriaLabelTemplate={card.remainingAriaLabelTemplate}
            onRefresh={() => console.log("Refreshed " + card.title)}
          />
        ))}
      </div>
    ),
  },
  {
    id: "groq-models-panel",
    name: "GroqModelsPanel",
    category: "Integrations",
    description: "Ultra-fast LLM inference model selector displaying tokens/second latency and model parameters.",
    tags: ["Groq", "AI Inference", "LLM", "Latency"],
    props: [
      { name: "labels", type: "GroqModelsPanelLabels", required: true, description: "All visible text, empty and error messages, context wording, status values, and refresh labels." },
      { name: "configured", type: "boolean", required: true, description: "Whether the host has saved the provider credentials." },
      { name: "models", type: "GroqModelItem[]", required: false, description: "Caller-provided available models. Pass this to keep the panel fully controlled." },
      { name: "loading / error", type: "boolean / string", required: false, description: "Host-controlled loading and error state." },
      { name: "onRefresh / loadModels", type: "function", required: false, description: "Refresh callback or async model loader." },
    ],
    code: `import React from "react";
import { GroqModelsPanel, type GroqModelsPanelLabels, type GroqModelItem } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const labels: GroqModelsPanelLabels = ${JSON.stringify(sampleGroqModelsPanelLabels, null, 2)};
const models: GroqModelItem[] = ${JSON.stringify(sampleGroqModels, null, 2)};

export default function GroqModelsPanelExample() {
  return (
    <div style={{ maxWidth: 460 }}>
      <GroqModelsPanel configured labels={labels} models={models} />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 460 }}>
        <GroqModelsPanel configured labels={sampleGroqModelsPanelLabels} models={sampleGroqModels} />
      </div>
    ),
  },
  {
    id: "provider-setup-guide",
    name: "ProviderSetupGuide",
    category: "Integrations",
    description: "Full-width, green-themed integration setup guide with a clear action path, secure credential checklist, and provider dashboard link.",
    tags: ["Setup Guide", "API Keys", "Onboarding"],
    props: [
      { name: "title / description", type: "ReactNode", required: true, description: "Guide heading and supporting setup copy." },
      { name: "dashboard", type: "ProviderSetupGuideLink", required: true, description: "External dashboard action with prop-driven label and URL. Legacy dashboardLabel/dashboardUrl props are also supported." },
      { name: "steps", type: "ProviderSetupStep[]", required: false, description: "Setup steps with optional documentation links." },
      { name: "requiredFields", type: "string[]", required: false, description: "Credentials or configuration values to prepare." },
      { name: "securityNote / footer", type: "string | ReactNode", required: false, description: "Security guidance and optional completion note." },
      { name: "logo", type: "ReactNode", required: false, description: "Provider icon or logo shown in the heading." },
    ],
    code: `import React from "react";
import { ProviderSetupGuide, VpnKeyOutlined as VpnKeyOutlinedIcon } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const steps = [
  {
    title: "Create an API key",
    description: "Generate a restricted secret key with only the permissions this integration needs.",
    link: { label: "Manage API keys", href: "https://dashboard.stripe.com/apikeys" },
  },
  {
    title: "Configure webhooks",
    description: "Register an endpoint so order and payment events arrive in your app.",
    link: { label: "View webhook guide", href: "https://docs.stripe.com/webhooks" },
  },
  {
    title: "Verify the connection",
    description: "Save the credentials and send a test event to confirm the integration is ready.",
  },
];

export default function ProviderSetupGuideExample() {
  return (
    <div style={{ width: "100%" }}>
      <ProviderSetupGuide
        title="Stripe Connect setup"
        description="Connect payments with secure credentials and a quick webhook check."
        dashboard={{ label: "Open Stripe dashboard", href: "https://dashboard.stripe.com" }}
        logo={<VpnKeyOutlinedIcon fontSize="small" />}
        requiredFields={["Publishable key", "Secret key", "Webhook secret"]}
        securityNote="Secret keys stay on your server and are encrypted at rest."
        footer="Never place secret keys in browser code."
        steps={steps}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%" }}>
        <ProviderSetupGuide
          title="Stripe Connect setup"
          description="Connect payments with secure credentials and a quick webhook check."
          dashboard={{ label: "Open Stripe dashboard", href: "https://dashboard.stripe.com" }}
          logo={<VpnKeyOutlinedIcon fontSize="small" />}
          requiredFields={["Publishable key", "Secret key", "Webhook secret"]}
          securityNote="Secret keys stay on your server and are encrypted at rest."
          footer="Never place secret keys in browser code."
          steps={providerSetupSteps}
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
  description: "Provider-neutral usage, AI model, and integration setup cards for third-party services.",
  components: integrationsComponents,
};
