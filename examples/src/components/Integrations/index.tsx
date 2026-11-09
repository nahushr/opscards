import React from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  ApifyUsagePanel,
  BrevoUsagePanel,
  PingramUsagePanel,
  GroqModelsPanel,
  ProviderSetupGuide,
} from "@simplishelf/opscards";
import { sampleApifyData, sampleBrevoData, sampleGroqModels } from "./data";

export const integrationsComponents: ComponentDoc[] = [
  {
    id: "apify-usage-panel",
    name: "ApifyUsagePanel",
    category: "Integrations",
    description: "Third-party scraper compute quota panel displaying monthly usage bars, active actor runs, and proxy bandwidth metrics.",
    tags: ["Apify", "Web Scraping", "Quota", "Usage"],
    props: [
      { name: "usage", type: "ApifyUsageData", required: false, description: "Compute metrics object." },
      { name: "onRefresh", type: "() => void", required: false, description: "Refresh quota button handler." },
    ],
    code: `import React from "react";
import { ApifyUsagePanel } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const usage = {
  available: true,
  maxMonthlyUsageUsd: 150.0,
  currentMonthlyUsageUsd: 42.8,
  remainingMonthlyUsageUsd: 107.2,
  activePlanName: "Business Tier (Proxy Pool)",
};

export default function ApifyUsagePanelExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <ApifyUsagePanel usage={usage} onRefresh={() => alert("Refreshed quota")} />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <ApifyUsagePanel usage={sampleApifyData} onRefresh={() => console.log("Refreshed Apify quota")} />
      </div>
    ),
  },
  {
    id: "brevo-usage-panel",
    name: "BrevoUsagePanel",
    category: "Integrations",
    description: "Transactional email & SMS service card tracking daily delivery volumes, remaining plan quota, and API connection status.",
    tags: ["Brevo", "Email API", "Transactional"],
    props: [
      { name: "usage", type: "BrevoUsageData", required: false, description: "Credit allocation metrics." },
      { name: "onRefresh", type: "() => void", required: false, description: "Refresh quota callback." },
    ],
    code: `import React from "react";
import { BrevoUsagePanel } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const usage = {
  available: true,
  remainingCredits: 18400,
  totalCredits: 25000,
  planName: "Enterprise Transactional",
  cycleEndAt: "2026-11-30",
};

export default function BrevoUsagePanelExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <BrevoUsagePanel usage={usage} onRefresh={() => alert("Refreshed Brevo")} />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <BrevoUsagePanel usage={sampleBrevoData} onRefresh={() => console.log("Refreshed Brevo")} />
      </div>
    ),
  },
  {
    id: "pingram-usage-panel",
    name: "PingramUsagePanel",
    category: "Integrations",
    description: "SMS and messaging gateway card displaying message quota, delivery success rates, and phone number provision status.",
    tags: ["Pingram", "SMS", "Messaging Gateway"],
    props: [
      { name: "usage", type: "PingramUsageData", required: false, description: "SMS cap and usage metrics." },
      { name: "onRefresh", type: "() => void", required: false, description: "Refresh quota callback." },
    ],
    code: `import React from "react";
import { PingramUsagePanel } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function PingramUsagePanelExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <PingramUsagePanel
        usage={{
          available: true,
          smsCap: 5000,
          smsUsed: 1240,
          smsRemaining: 3760,
          billingCycleEndAt: "2026-11-30",
        }}
        onRefresh={() => alert("Refreshed Pingram")}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <PingramUsagePanel
          usage={{
            available: true,
            smsCap: 5000,
            smsUsed: 1240,
            smsRemaining: 3760,
            billingCycleEndAt: "2026-11-30",
          }}
          onRefresh={() => console.log("Refreshed Pingram")}
        />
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
      { name: "models", type: "GroqModelItem[]", required: false, description: "List of available models." },
      { name: "onSelectModel", type: "(id: string) => void", required: false, description: "Model pick callback." },
    ],
    code: `import React from "react";
import { GroqModelsPanel } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function GroqModelsPanelExample() {
  return (
    <div style={{ maxWidth: 460 }}>
      <GroqModelsPanel onSelectModel={(id) => alert(\`Selected model: \${id}\`)} />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 460 }}>
        <GroqModelsPanel onSelectModel={(id) => console.log("Selected model:", id)} />
      </div>
    ),
  },
  {
    id: "provider-setup-guide",
    name: "ProviderSetupGuide",
    category: "Integrations",
    description: "Step-by-step onboarding walkthrough card guiding developers through API credential generation and webhook verification.",
    tags: ["Setup Guide", "API Keys", "Onboarding"],
    props: [
      { name: "providerName", type: "string", required: true, description: "Integration name (e.g. 'Stripe')." },
      { name: "steps", type: "ProviderSetupStep[]", required: true, description: "List of verification instructions." },
    ],
    code: `import React from "react";
import { ProviderSetupGuide } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const steps = [
  { title: "Create API Key", description: "Generate a restricted key in the merchant dashboard." },
  { title: "Configure Webhooks", description: "Register the endpoint URL for order status updates." },
  { title: "Verify Connectivity", description: "Perform a live signature handshake test." },
];

export default function ProviderSetupGuideExample() {
  return (
    <div style={{ maxWidth: 480 }}>
      <ProviderSetupGuide steps={steps} />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 480 }}>
        <ProviderSetupGuide
          provider="Stripe Connect"
          description="Follow the steps below to connect your merchant account."
          dashboardLabel="Open Stripe Dashboard"
          dashboardUrl="https://dashboard.stripe.com"
          requiredFields={["Publishable Key", "Secret Key", "Webhook Secret"]}
          securityNote="API credentials are encrypted with AES-256 before storage."
          steps={[
            { title: "Create API Key", description: "Generate a restricted key in the merchant dashboard." },
            { title: "Configure Webhooks", description: "Register the endpoint URL for order status updates." },
            { title: "Verify Connectivity", description: "Perform a live signature handshake test." },
          ]}
        />
      </div>
    ),
  },
];

export const integrationsCategory: FeatureGroup = {
  id: "Integrations",
  name: "Integrations & APIs",
  icon: "link",
  badge: "5 Cards",
  description: "Third-party connector cards for Apify scraping, Brevo transactional email, Pingram SMS, and Groq AI inference.",
  components: integrationsComponents,
};
