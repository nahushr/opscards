import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  CountryStateCityUsagePanel,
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
      available: false,
      value: null,
      valueLabel: "remaining",
      message: "Live Apify usage is shown in Find Prospect Leads after the local token is connected.",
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
      available: false,
      value: null,
      valueLabel: "credits remaining",
      message: "Brevo does not expose a live balance in this showcase.",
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
      available: false,
      value: null,
      valueLabel: "SMS remaining",
      message: "Pingram does not expose a live balance in this showcase.",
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
    id: "email-service",
    name: "EmailService",
    category: "Integrations",
    description: "Server-side Brevo email adapter for prospect outreach with recipient validation and provider response handling.",
    tags: ["Integrations", "Brevo", "Email", "Outreach"],
    props: [
      { name: "apiKey / senderEmail / senderName", type: "string", required: true, description: "Brevo credentials and sender identity. Keep them on the trusted server and outside browser bundles." },
      { name: "apiBaseUrl / fetcher", type: "string / typeof fetch", required: false, description: "Optional provider endpoint and fetch implementation for server tests." },
      { name: "send(request)", type: "(request: EmailServiceSendRequest) => Promise<EmailServiceSendResult>", required: true, description: "Sends one HTML email to one or more recipients and returns provider message IDs." },
    ],
    code: `import { createEmailService } from "@simplishelf/opscards";

// Create this adapter in a trusted server module. Never pass the key to the browser.
const emailService = createEmailService({
  apiKey: process.env.BREVO_API_KEY!,
  senderEmail: process.env.BREVO_SENDER_EMAIL!,
  senderName: process.env.BREVO_SENDER_NAME!,
});

await emailService.send({
  recipients: [{ email: "partner@example.com", name: "Partner team" }],
  subject: "Partnership opportunity",
  htmlContent: "<p>Hello, let’s talk about a partnership.</p>",
});`,
    dataSchema: {
      name: "EmailService",
      description: "Brevo SMTP API adapter with server-owned credentials and injected fetch support.",
      typescriptInterface: `export interface EmailServiceSendRequest {
  recipients: readonly { email: string; name?: string }[];
  subject: string;
  htmlContent: string;
}

export interface EmailServiceSendResult {
  messageId?: string;
  messageIds?: string[];
}`,
      fields: [
        { name: "recipients", type: "EmailServiceRecipient[]", required: true, description: "At least one recipient with an email and optional display name." },
        { name: "subject / htmlContent", type: "string", required: true, description: "Email subject and HTML body." },
      ],
    },
    render: () => (
      <div style={{ width: "100%" }}>
        <ProviderSetupGuide
          title="Brevo email service"
          description="The prospect outreach form uses this adapter behind the local server-side bridge."
          dashboard={{ label: "Brevo API keys", href: "https://app.brevo.com/settings/keys/api" }}
          logo={<EmailIcon fontSize="small" />}
          requiredFields={["Brevo API key", "Verified sender email", "Sender name"]}
          securityNote="The showcase keeps the credential in examples/.env.local and never exposes it through Vite client variables."
          footer="Live sends require a currently valid Brevo key and verified sender."
        />
      </div>
    ),
  },
  {
    id: "sms-service",
    name: "SmsService",
    category: "Integrations",
    description: "Server-side Pingram transactional SMS adapter with recipient validation and provider tracking IDs.",
    tags: ["Integrations", "Pingram", "SMS", "Outreach"],
    props: [
      { name: "apiKey", type: "string", required: true, description: "Pingram bearer token. Keep it on the trusted server and outside browser bundles." },
      { name: "apiBaseUrl / fetcher", type: "string / typeof fetch", required: false, description: "Optional provider endpoint and fetch implementation for server tests." },
      { name: "send(request)", type: "(request: SmsServiceSendRequest) => Promise<SmsServiceSendResult>", required: true, description: "Sends one message and returns the provider tracking ID." },
    ],
    code: `import { createSmsService } from "@simplishelf/opscards";

// Create this adapter in a trusted server module. Never pass the key to the browser.
const smsService = createSmsService({ apiKey: process.env.PINGRAM_API_KEY! });

const result = await smsService.send({
  recipient: "+15125550100",
  message: "Hello from our partnerships team.",
  type: "transactional",
});
console.log(result.trackingId);`,
    dataSchema: {
      name: "SmsService",
      description: "Pingram SMS adapter with server-owned credentials and injected fetch support.",
      typescriptInterface: `export interface SmsServiceSendRequest {
  recipient: string;
  message: string;
  type?: "transactional" | "marketing";
}

export interface SmsServiceSendResult {
  trackingId: string;
}`,
      fields: [
        { name: "recipient / message", type: "string", required: true, description: "Destination phone number and message text." },
        { name: "type", type: "'transactional' | 'marketing'", required: false, default: "'transactional'", description: "Pingram message classification." },
      ],
    },
    render: () => (
      <div style={{ width: "100%" }}>
        <ProviderSetupGuide
          title="Pingram SMS service"
          description="The prospect outreach form sends selected business phone numbers through a local server-side bridge."
          dashboard={{ label: "Pingram", href: "https://pingram.io" }}
          logo={<SmsIcon fontSize="small" />}
          requiredFields={["Pingram bearer token", "Approved sender or route"]}
          securityNote="The provider token is read by the local Vite server and is never exposed through VITE_ variables."
          footer="Live sends require a currently valid Pingram token."
        />
      </div>
    ),
  },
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
  {
    id: "country-state-city-usage-panel",
    name: "CountryStateCityUsagePanel",
    category: "Integrations",
    description: "Quota & cache status card for the CountryStateCity API (dr5hn/countries-states-cities-database), showing daily/monthly limits, cached entries, and dataset version.",
    tags: ["Countries", "States", "Cities", "Quota", "Integration", "API"],
    props: [
      { name: "quota", type: "CountryStateCityQuota | null", required: true, description: "Quota object returned by `createCountryStateCityService().getQuota()`." },
      { name: "cachedEntries", type: "number", required: false, default: "0", description: "Number of cached location responses stored locally." },
      { name: "loading", type: "boolean", required: false, description: "Show loading progress bar." },
      { name: "onRefresh", type: "() => void", required: false, description: "Optional refresh callback." },
    ],
    code: `<CountryStateCityUsagePanel
  quota={{ available: true, plan: "community", dailyUsed: 1, dailyLimit: 100, monthlyUsed: 1, monthlyLimit: 3000, dataVersion: "v6.2.0" }}
  cachedEntries={4}
  onRefresh={() => console.log("Refresh quota")}
/>`,
    render: () => (
      <div style={{ width: "100%" }}>
        <CountryStateCityUsagePanel
          quota={{
            available: true,
            plan: "community",
            dailyUsed: 1,
            dailyLimit: 100,
            monthlyUsed: 1,
            monthlyLimit: 3000,
            dataVersion: "v6.2.0-export.1-2026.11.24",
          }}
          cachedEntries={4}
          onRefresh={() => console.log("Refresh CountryStateCity quota")}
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
