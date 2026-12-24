import {
  ApifyUsagePanel,
  BrevoUsagePanel,
  CountryStateCityUsagePanel,
  GroqModelsPanel,
  IntegrationUsageCard,
  PingramUsagePanel,
  type CompanySettingsFormProps,
  type ProviderUsagePanelLabels,
} from "@simplishelf/opscards";
import { sampleGroqModels, sampleGroqModelsPanelLabels } from "../../Integrations/data";
import {
  ApifyLogo,
  BrevoLogo,
  ClaudeLogo,
  CloudinaryLogo,
  CountryStateCityLogo,
  FiguralLogo,
  GeminiLogo,
  GiphyLogo,
  GitHubLogo,
  GrokLogo,
  GroqLogo,
  OpenAiLogo,
  PayPalLogo,
  PingramLogo,
  RazorpayLogo,
  ShippoLogo,
  ShipRocketLogo,
  StripeLogo,
} from "./integrationLogos";
import { SAMPLE_LOCATION_COVERAGE } from "./locationCoverageData";

const brevoLabels: ProviderUsagePanelLabels = {
  title: "Brevo email credits",
  description: "Remaining transactional email allowance for this client.",
  valueLabel: "credits remaining",
  emptyMessage: "Save a Brevo API key to view remaining credits.",
  refreshLabel: "Refresh Brevo usage",
  providerName: "Brevo",
  unavailableDateTemplate: "Not reported by {provider}",
  unavailableMessage: "Brevo usage is temporarily unavailable.",
  emptyValue: "—",
  loadingAriaLabelTemplate: "Loading {title}",
  remainingAriaLabelTemplate: "{percent}% remaining",
  currencyCode: "USD",
  planLabel: "Plan",
  cycleEndLabel: "Cycle ends",
  resetLabel: "Resets",
  usageLabel: "Used",
  smsUnitLabel: "emails",
  sentSummaryTemplate: "{used} sent",
  sentDetailTemplate: "{used} emails sent",
  usedOfTotalTemplate: "{used} used of {total}",
};

const apifyLabels: ProviderUsagePanelLabels = {
  title: "Apify credit",
  description: "Monthly actor allowance remaining for lead automation.",
  valueLabel: "monthly credit remaining",
  emptyMessage: "Save an Apify API token to view monthly usage.",
  refreshLabel: "Refresh Apify usage",
  providerName: "Apify",
  unavailableDateTemplate: "Not reported by {provider}",
  unavailableMessage: "Apify usage is temporarily unavailable.",
  emptyValue: "—",
  loadingAriaLabelTemplate: "Loading {title}",
  remainingAriaLabelTemplate: "{percent}% remaining",
  currencyCode: "USD",
  planLabel: "Plan",
  cycleEndLabel: "Cycle ends",
  resetLabel: "Resets",
  usageLabel: "Used",
  smsUnitLabel: "runs",
  sentSummaryTemplate: "{used} used",
  sentDetailTemplate: "{used} used",
  usedOfTotalTemplate: "{used} used of {total}",
};

const pingramLabels: ProviderUsagePanelLabels = {
  title: "Pingram SMS allowance",
  description: "Monthly SMS send limit and billing cycle usage.",
  valueLabel: "SMS remaining",
  emptyMessage: "Save a Pingram secret API key to view SMS allowance.",
  refreshLabel: "Refresh Pingram usage",
  providerName: "Pingram",
  unavailableDateTemplate: "Not reported by {provider}",
  unavailableMessage: "Pingram usage is temporarily unavailable.",
  emptyValue: "—",
  loadingAriaLabelTemplate: "Loading {title}",
  remainingAriaLabelTemplate: "{percent}% remaining",
  currencyCode: "USD",
  planLabel: "Plan",
  cycleEndLabel: "Cycle ends",
  resetLabel: "Resets",
  usageLabel: "Used",
  smsUnitLabel: "SMS",
  sentSummaryTemplate: "{used} SMS sent",
  sentDetailTemplate: "{used} SMS sent",
  usedOfTotalTemplate: "{used} used of {total}",
};

export const companySettingsFormProps: CompanySettingsFormProps = {
  availableCountries: SAMPLE_LOCATION_COVERAGE.map((c) => c.name),
  locationData: SAMPLE_LOCATION_COVERAGE,
  categories: [
    { id: "all", label: "All Integrations" },
    { id: "payments", label: "Payments" },
    { id: "shipping", label: "Shipping & Logistics" },
    { id: "communications", label: "Email & SMS" },
    { id: "ai", label: "AI & Automation" },
    { id: "data", label: "Data & Locations" },
    { id: "media", label: "Media Storage" },
  ],
  integrations: [
    {
      id: "stripe",
      name: "Stripe",
      category: "payments",
      categoryLabel: "Payment Gateway",
      description: "Accept card payments, process online checkouts, and verify webhooks.",
      brandColor: "#635BFF",
      logo: <StripeLogo size={36} />,
      dashboardUrl: "https://dashboard.stripe.com/",
      dashboardLabel: "Open Stripe Dashboard",
      credentialKeys: ["stripePublishableKey", "stripeSecretKey"],
      requiredFields: ["Stripe Publishable Key", "Stripe Secret Key", "Stripe Webhook Secret"],
      securityNote: "The Secret key and Webhook Secret are server-only credentials. Use Test mode during development.",
      steps: [
        { title: "Open Stripe API keys", description: "Sign in to Stripe Dashboard and open Developers → API keys." },
        { title: "Copy keys", description: "Paste Publishable key (pk_...) and Secret key (sk_...) below." },
        { title: "Add webhook secret", description: "Create an HTTPS webhook endpoint and paste the signing secret (whsec_...)." },
      ],
      fields: [
        { key: "stripePublishableKey", label: "Stripe Publishable Key", type: "text", placeholder: "pk_test_... or pk_live_..." },
        { key: "stripeSecretKey", label: "Stripe Secret Key", type: "password", placeholder: "sk_test_... or sk_live_..." },
        { key: "stripeWebhookSecret", label: "Stripe Webhook Secret", type: "password", placeholder: "whsec_..." },
      ],
    },
    {
      id: "razorpay",
      name: "Razorpay",
      category: "payments",
      categoryLabel: "Payment Gateway",
      description: "Accept INR payments, UPI, cards, and manage checkout order limits.",
      brandColor: "#3395FF",
      logo: <RazorpayLogo size={36} />,
      dashboardUrl: "https://dashboard.razorpay.com/app/keys",
      dashboardLabel: "Open Razorpay keys",
      credentialKeys: ["razorpayApiKey", "merchantId"],
      requiredFields: ["Merchant ID", "API Key", "API Secret", "Order Limit (INR)"],
      securityNote: "Keep the API Secret backend-only and use separate Test and Live keys.",
      steps: [
        { title: "Choose mode", description: "Select Test or Live mode in Razorpay Dashboard before generating keys." },
        { title: "Generate API key", description: "Go to Account & Settings → API Keys → Generate Key and paste both values." },
        { title: "Copy Merchant ID", description: "Copy the merchant identifier and set the maximum INR order limit." },
      ],
      fields: [
        { key: "merchantId", label: "Razorpay Merchant ID", type: "text", placeholder: "merchant_..." },
        { key: "razorpayApiKey", label: "Razorpay API Key", type: "password", placeholder: "rzp_test_... or rzp_live_..." },
        { key: "razorpayApiSecret", label: "Razorpay API Secret", type: "password", placeholder: "API Secret" },
        { key: "razorpayLimit", label: "Razorpay Order Limit (INR)", type: "number", placeholder: "50000" },
      ],
    },
    {
      id: "paypal",
      name: "PayPal",
      category: "payments",
      categoryLabel: "Payment Gateway",
      description: "Connect PayPal Checkout for USD purchase orders and hosted checkouts.",
      brandColor: "#0079C1",
      logo: <PayPalLogo size={36} />,
      dashboardUrl: "https://developer.paypal.com/dashboard/",
      dashboardLabel: "Open PayPal Developer",
      credentialKeys: ["paypalClientId", "paypalSecretKey", "paypalSandboxUrl", "paypalEmail"],
      requiredFields: ["Client ID", "Secret Key", "Sandbox URL", "Sandbox Region"],
      securityNote: "PayPal credentials are used only by the API to create and capture hosted orders.",
      steps: [
        { title: "Select app", description: "Open PayPal Developer Dashboard and choose the client application." },
        { title: "Copy credentials", description: "Copy Client ID and Secret Key (do not include Bearer prefix)." },
        { title: "Configure sandbox", description: "Optionally set sandbox URL, region, email, and password for QA." },
      ],
      fields: [
        { key: "paypalClientId", label: "PayPal Client ID", type: "text", placeholder: "PayPal application client ID" },
        { key: "paypalSecretKey", label: "PayPal Secret Key", type: "password", placeholder: "PayPal application secret" },
        { key: "paypalSandboxUrl", label: "PayPal Sandbox URL", type: "text", placeholder: "https://sandbox.paypal.com" },
        { key: "paypalSandboxRegion", label: "PayPal Sandbox Region", type: "text", placeholder: "US" },
        { key: "paypalEmail", label: "PayPal Sandbox Email", type: "email", placeholder: "sandbox-business@example.com" },
        { key: "paypalPassword", label: "PayPal Sandbox Password", type: "password", placeholder: "Sandbox account password" },
      ],
    },
    {
      id: "brevo",
      name: "Brevo",
      category: "communications",
      categoryLabel: "Transactional Email",
      description: "Send transactional emails, user invitations, and monitor remaining credits.",
      brandColor: "#0B996F",
      logo: <BrevoLogo size={36} />,
      dashboardUrl: "https://app.brevo.com/settings/keys/api",
      dashboardLabel: "Open Brevo",
      credentialKeys: ["brevoApiKey", "brevoEmailAddress"],
      requiredFields: ["Brevo API Key", "Email Address"],
      securityNote: "Use a dedicated v3 API key for this client and rotate it if exposed.",
      steps: [
        { title: "Open SMTP & API", description: "Go to Settings → SMTP & API → API Keys in Brevo." },
        { title: "Create v3 key", description: "Generate a new v3 API key and paste it into Brevo API Key." },
        { title: "Verify sender", description: "Enter the verified sender email address used for outgoing emails." },
      ],
      footer: (
        <BrevoUsagePanel
          usage={{
            available: true,
            remainingCredits: 8420,
            usedCredits: 1580,
            totalCredits: 10000,
            planType: "Starter",
            resetAt: "2027-01-01T00:00:00Z",
          }}
          loading={false}
          labels={brevoLabels}
          onRefresh={() => console.log("Refresh Brevo usage")}
        />
      ),
      fields: [
        { key: "brevoApiKey", label: "Brevo API Key", type: "password", placeholder: "xkeysib-..." },
        { key: "brevoEmailAddress", label: "Brevo Email Address", type: "email", placeholder: "noreply@company.com" },
      ],
    },
    {
      id: "pingram",
      name: "Pingram",
      category: "communications",
      categoryLabel: "SMS Messaging",
      description: "Send secure payment links and outreach by SMS with usage tracking.",
      brandColor: "#10B981",
      logo: <PingramLogo size={36} />,
      dashboardUrl: "https://www.pingram.io/docs/api-reference/operations/sms_send/",
      dashboardLabel: "Open Pingram docs",
      credentialKeys: ["pingramApiKey"],
      requiredFields: ["Pingram Secret API Key"],
      securityNote: "Pingram keys authorize SMS delivery and must remain server-side.",
      steps: [
        { title: "Create secret key", description: "Open Pingram API keys and create a secret API key." },
        { title: "Configure sender", description: "Complete sender number and any required A2P registration." },
        { title: "Verify allowance", description: "Save settings and refresh the SMS allowance panel below." },
      ],
      footer: (
        <PingramUsagePanel
          usage={{
            available: true,
            smsCap: 500,
            smsUsed: 124,
            smsRemaining: 376,
            billingCycleEndAt: "2027-01-01T00:00:00Z",
          }}
          loading={false}
          labels={pingramLabels}
          onRefresh={() => console.log("Refresh Pingram usage")}
        />
      ),
      fields: [
        { key: "pingramApiKey", label: "Pingram Secret API Key", type: "password", placeholder: "pingram_sk_..." },
      ],
    },
    {
      id: "shiprocket",
      name: "ShipRocket",
      category: "shipping",
      categoryLabel: "Shipping & Courier",
      description: "Automate domestic shipping, generate labels, and monitor wallet balance.",
      brandColor: "#6C5CE7",
      logo: <ShipRocketLogo size={36} />,
      dashboardUrl: "https://app.shiprocket.in/",
      dashboardLabel: "Open ShipRocket",
      credentialKeys: ["shipRocketEmail", "shipRocketPassword"],
      requiredFields: ["ShipRocket Email", "ShipRocket Password"],
      securityNote: "Use a dedicated ShipRocket API user, not your main app login.",
      steps: [
        { title: "Open API settings", description: "Sign in to ShipRocket Panel → Settings → API → Configure." },
        { title: "Create API user", description: "Generate a dedicated API user email and password." },
        { title: "Add pickup location", description: "Ensure at least one pickup location and wallet balance are ready." },
      ],
      fields: [
        { key: "shipRocketEmail", label: "ShipRocket Email", type: "email", placeholder: "shipping@company.com" },
        { key: "shipRocketPassword", label: "ShipRocket Password", type: "password", placeholder: "API user password" },
        { key: "shipRocketWalletBalance", label: "Wallet Balance", type: "text", disabled: true, readOnlyValue: "₹ 14,250.50" },
      ],
    },
    {
      id: "shippo",
      name: "Shippo",
      category: "shipping",
      categoryLabel: "US Shipping Rates",
      description: "Calculate multi-carrier US shipping rates and parcel fulfillment.",
      brandColor: "#20B26C",
      logo: <ShippoLogo size={36} />,
      dashboardUrl: "https://apps.goshippo.com/",
      dashboardLabel: "Open Shippo",
      credentialKeys: ["shippoApiKey"],
      requiredFields: ["Shippo API Key"],
      securityNote: "Do not include the Authorization header or ShippoToken prefix.",
      steps: [
        { title: "Open Developer Keys", description: "In Shippo, open API Configuration → Developer Keys." },
        { title: "Copy token once", description: "Use shippo_test_ for dev or shippo_live_ for production." },
        { title: "Connect carriers", description: "Verify carrier accounts and complete pickup addresses." },
      ],
      fields: [
        { key: "shippoApiKey", label: "Shippo API Key", type: "password", placeholder: "shippo_test_... or shippo_live_..." },
      ],
    },
    {
      id: "figural",
      name: "Figural",
      category: "shipping",
      categoryLabel: "Shipment Insurance",
      description: "Quote and purchase parcel insurance for United States USD shipments.",
      brandColor: "#1E40AF",
      logo: <FiguralLogo size={36} />,
      dashboardUrl: "https://developer.figural.com/",
      dashboardLabel: "Open Figural",
      credentialKeys: ["insuranceApiIdentifier", "insuranceApiSecret"],
      requiredFields: ["Insurance API Identifier", "Insurance API Secret"],
      securityNote: "Figural credentials are sensitive and used only by the server.",
      steps: [
        { title: "Activate product", description: "Enable parcel insurance and billing inside Figural." },
        { title: "Create credentials", description: "Reveal the API identifier and API secret in developer settings." },
        { title: "Test US order", description: "Save and request an insurance quote on a USD US shipment." },
      ],
      fields: [
        { key: "insuranceApiIdentifier", label: "Insurance API Identifier", type: "text", placeholder: "API identifier" },
        { key: "insuranceApiSecret", label: "Insurance API Secret", type: "password", placeholder: "API secret" },
      ],
    },
    {
      id: "groq",
      name: "Groq Cloud",
      category: "ai",
      categoryLabel: "AI Acceleration",
      description: "High-speed LLM inference, AI assistant workflows, and model catalog.",
      brandColor: "#F55036",
      logo: <GroqLogo size={36} />,
      dashboardUrl: "https://console.groq.com/keys",
      dashboardLabel: "Open Groq API keys",
      credentialKeys: ["groqApiKey"],
      requiredFields: ["Groq Cloud API Key"],
      securityNote: "Groq keys start with gsk_ and must stay server-side.",
      steps: [
        { title: "Open API Keys", description: "Sign in to Groq Console and choose your client organization." },
        { title: "Create key", description: "Copy the gsk_ secret key without Bearer prefix or quotes." },
        { title: "Review models", description: "Inspect active models and token limits in the panel below." },
      ],
      footer: (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
          <IntegrationUsageCard
            title="Groq Cloud API rate limits"
            description="Per-model rate limits (RPM, RPD, TPM, TPD). Groq returns remaining limits in response headers and does not expose a live credit balance endpoint via API key."
            usage={{
              available: true,
              value: "14,400",
              valueLabel: "requests / day (8B instant quota)",
              summary: "Quota tracked per model",
              remainingPercent: 84,
              details: [
                { label: "llama-3.3-70b-versatile", value: "30 RPM · 1K RPD · 12K TPM · 100K TPD" },
                { label: "llama-3.1-8b-instant", value: "30 RPM · 14.4K RPD · 6K TPM · 500K TPD" },
                { label: "mixtral-8x7b-32768", value: "30 RPM · 14.4K RPD · 5K TPM · 500K TPD" },
                { label: "gemma2-9b-it", value: "30 RPM · 14.4K RPD · 15K TPM · 500K TPD" },
              ],
            }}
            loading={false}
            emptyMessage="Save a Groq API key above to view model rate limits."
            unavailableMessage="Groq rate limits are unavailable. View live usage in Groq Console."
            emptyValue="—"
            loadingAriaLabelTemplate="Loading {title}"
            refreshLabel="Refresh Groq limits"
            remainingAriaLabelTemplate="{percent}% remaining"
            onRefresh={() => console.log("Refresh Groq usage")}
          />
          <GroqModelsPanel
            labels={sampleGroqModelsPanelLabels}
            clientId={101}
            configured
            models={sampleGroqModels}
            onRefresh={() => console.log("Refresh Groq models")}
          />
        </div>
      ),
      fields: [
        { key: "groqApiKey", label: "Groq Cloud API Key", type: "password", placeholder: "gsk_..." },
      ],
    },
    {
      id: "gemini",
      name: "Google Gemini",
      category: "ai",
      categoryLabel: "AI Models",
      description: "Gemini models for server-side workspace AI assistant requests.",
      brandColor: "#4285F4",
      logo: <GeminiLogo size={36} />,
      dashboardUrl: "https://aistudio.google.com/apikey",
      dashboardLabel: "Open Google AI Studio",
      credentialKeys: ["geminiApiKey", "geminiKeyName", "geminiProjectName", "geminiProjectNumber"],
      requiredFields: ["Google Gemini API Key", "Name", "Project name", "Project number"],
      securityNote: "Restrict the key to the Gemini API and rotate it if exposed.",
      steps: [
        { title: "Create API key", description: "Generate a Gemini API key in Google AI Studio for this project." },
        { title: "Paste & save", description: "Save the key below so workspace AI uses it server-side." },
        { title: "Check rate limits", description: "Google sets quotas per model (RPM / TPM / RPD) in Google AI Studio — no balance endpoint exists for API keys." },
      ],
      footer: (
        <IntegrationUsageCard
          title="Google Gemini API limits"
          description="Per-model rate limits (requests/min, tokens/min, requests/day). Google does not expose a live credit balance via API key; view real-time billing in AI Studio."
          usage={{
            available: true,
            value: "1,500",
            valueLabel: "requests / day (Flash free/default quota)",
            summary: "Quota tracked per model",
            remainingPercent: 78,
            details: [
              { label: "gemini-2.5-pro", value: "5 RPM · 250K TPM · 100 RPD" },
              { label: "gemini-2.5-flash", value: "10 RPM · 250K TPM · 250 RPD" },
              { label: "gemini-2.0-flash", value: "15 RPM · 1M TPM · 1,500 RPD" },
              { label: "gemini-2.0-flash-lite", value: "30 RPM · 1M TPM · 1,500 RPD" },
            ],
          }}
          loading={false}
          emptyMessage="Save a Google Gemini API key above to view model rate limits."
          unavailableMessage="Gemini usage is unavailable. View live quotas in Google AI Studio."
          emptyValue="—"
          loadingAriaLabelTemplate="Loading {title}"
          refreshLabel="Refresh Gemini limits"
          remainingAriaLabelTemplate="{percent}% remaining"
          onRefresh={() => console.log("Refresh Gemini usage")}
        />
      ),
      fields: [
        { key: "geminiApiKey", label: "API Key", type: "password", placeholder: "Gemini API key" },
        { key: "geminiKeyName", label: "Name", type: "text", placeholder: "e.g. OpsCard" },
        { key: "geminiProjectName", label: "Project name", type: "text", placeholder: "projects/123456789" },
        { key: "geminiProjectNumber", label: "Project number", type: "text", placeholder: "123456789" },
      ],
    },
    {
      id: "openai",
      name: "ChatGPT (OpenAI)",
      category: "ai",
      categoryLabel: "AI Models",
      description: "OpenAI GPT models for workspace assistant replies, summaries, and automation.",
      brandColor: "#10A37F",
      logo: <OpenAiLogo size={36} />,
      dashboardUrl: "https://platform.openai.com/api-keys",
      dashboardLabel: "Open OpenAI Platform",
      credentialKeys: ["openaiApiKey", "openaiTrackingId", "openaiOrgId"],
      requiredFields: ["OpenAI API Key"],
      securityNote: "Keep your OpenAI API key server-side and restrict it to required project models.",
      steps: [
        { title: "Create project key", description: "Open platform.openai.com → API keys and generate a scoped secret key." },
        { title: "Optional org / project", description: "Add your Organization ID if requests must bill against a specific workspace." },
        { title: "Paste & save", description: "Save credentials below to enable ChatGPT models in AI Bot Chat." },
      ],
      footer: (
        <IntegrationUsageCard
          title="OpenAI API limits"
          description="Tier-based per-model rate limits (RPM / TPM). View live billing balance inside OpenAI Platform."
          usage={{
            available: true,
            value: "5,000",
            valueLabel: "requests / min (Tier 2 default)",
            summary: "Quota tracked per model",
            remainingPercent: 84,
            details: [
              { label: "gpt-4o", value: "5,000 RPM · 450K TPM" },
              { label: "gpt-4o-mini", value: "5,000 RPM · 2M TPM" },
              { label: "gpt-4.1", value: "5,000 RPM · 450K TPM" },
              { label: "o3-mini", value: "1,000 RPM · 200K TPM" },
            ],
          }}
          loading={false}
          emptyMessage="Save an OpenAI API key above to view model rate limits."
          unavailableMessage="OpenAI usage is unavailable. Check platform.openai.com/usage."
          emptyValue="—"
          loadingAriaLabelTemplate="Loading {title}"
          refreshLabel="Refresh OpenAI limits"
          remainingAriaLabelTemplate="{percent}% remaining"
          onRefresh={() => console.log("Refresh OpenAI usage")}
        />
      ),
      fields: [
        { key: "openaiApiKey", label: "OpenAI API Key", type: "password", placeholder: "sk-proj-..." },
        { key: "openaiTrackingId", label: "Tracking ID", type: "text", placeholder: "key_..." },
        { key: "openaiOrgId", label: "Organization ID (optional)", type: "text", placeholder: "org-..." },
      ],
    },
    {
      id: "grok",
      name: "Grok (xAI)",
      category: "ai",
      categoryLabel: "AI Models",
      description: "xAI Grok models for real-time reasoning and workspace assistant responses.",
      brandColor: "#0B0D10",
      logo: <GrokLogo size={36} />,
      dashboardUrl: "https://console.x.ai/",
      dashboardLabel: "Open xAI Console",
      credentialKeys: ["grokApiKey"],
      requiredFields: ["xAI API Key"],
      securityNote: "Store xAI keys server-side only and rotate them periodically.",
      steps: [
        { title: "Create API key", description: "Open console.x.ai → API Keys and generate a key for this client." },
        { title: "Paste & save", description: "Save credentials below to enable Grok models in AI Bot Chat." },
      ],
      footer: (
        <IntegrationUsageCard
          title="xAI Grok API limits"
          description="Live token usage and rate limits are returned per chat request in response headers/body."
          usage={{
            available: true,
            value: "Live",
            valueLabel: "models fetched via api.x.ai/v1/models",
            summary: "Quota tracked per model",
            remainingPercent: 88,
            details: [
              { label: "grok-3", value: "131K context · OpenAI-compatible API" },
              { label: "grok-3-mini", value: "131K context · Fast reasoning" },
            ],
          }}
          loading={false}
          emptyMessage="Save an xAI API key above to view Grok models and limits."
          unavailableMessage="Grok usage is unavailable."
          emptyValue="—"
          loadingAriaLabelTemplate="Loading {title}"
          refreshLabel="Refresh Grok limits"
          remainingAriaLabelTemplate="{percent}% remaining"
          onRefresh={() => console.log("Refresh Grok usage")}
        />
      ),
      fields: [
        { key: "grokApiKey", label: "xAI Grok API Key", type: "password", placeholder: "xai-..." },
      ],
    },
    {
      id: "claude",
      name: "Claude (Anthropic)",
      category: "ai",
      categoryLabel: "AI Models",
      description: "Anthropic Claude models for complex reasoning, coding, and long-context assistant tasks.",
      brandColor: "#D97757",
      logo: <ClaudeLogo size={36} />,
      dashboardUrl: "https://console.anthropic.com/settings/keys",
      dashboardLabel: "Open Anthropic Console",
      credentialKeys: ["claudeApiKey", "claudeWorkspaceId"],
      requiredFields: ["Anthropic API Key"],
      securityNote: "Store Anthropic keys server-side only; rotate immediately if exposed.",
      steps: [
        { title: "Create API key", description: "Go to console.anthropic.com → API Keys and create a key for this client." },
        { title: "Assign workspace", description: "Optionally set a Workspace ID for isolated usage tracking and budgets." },
        { title: "Paste & save", description: "Save credentials below to enable Claude models in AI Bot Chat." },
      ],
      footer: (
        <IntegrationUsageCard
          title="Anthropic Claude limits"
          description="Per-model throughput limits (RPM / ITPM / OTPM). Live credit balance is managed in Anthropic Console."
          usage={{
            available: true,
            value: "1,000",
            valueLabel: "requests / min (Tier 2 default)",
            summary: "Quota tracked per model",
            remainingPercent: 81,
            details: [
              { label: "claude-sonnet-4", value: "1,000 RPM · 80K ITPM · 16K OTPM" },
              { label: "claude-opus-4", value: "1,000 RPM · 40K ITPM · 8K OTPM" },
              { label: "claude-3-5-haiku", value: "1,000 RPM · 100K ITPM · 20K OTPM" },
            ],
          }}
          loading={false}
          emptyMessage="Save an Anthropic API key above to view model rate limits."
          unavailableMessage="Claude usage is unavailable. Check console.anthropic.com."
          emptyValue="—"
          loadingAriaLabelTemplate="Loading {title}"
          refreshLabel="Refresh Claude limits"
          remainingAriaLabelTemplate="{percent}% remaining"
          onRefresh={() => console.log("Refresh Claude usage")}
        />
      ),
      fields: [
        { key: "claudeApiKey", label: "Anthropic API Key", type: "password", placeholder: "sk-ant-api03-..." },
        { key: "claudeWorkspaceId", label: "Workspace ID (optional)", type: "text", placeholder: "wrkspc_..." },
      ],
    },
    {
      id: "apify",
      name: "Apify",
      category: "data",
      categoryLabel: "Web Automation",
      description: "Server-side actor automation, Google Maps lead scraping, and usage tracking.",
      brandColor: "#00A699",
      logo: <ApifyLogo size={36} />,
      dashboardUrl: "https://console.apify.com/account#/integrations",
      dashboardLabel: "Open Apify integrations",
      credentialKeys: ["apifyApiKey"],
      requiredFields: ["Apify API Key"],
      securityNote: "Use a scoped token per client and never expose it in browser code.",
      steps: [
        { title: "Open API & Integrations", description: "Go to Apify Console → Settings → API & Integrations." },
        { title: "Create scoped token", description: "Copy the token without Bearer prefix and paste it below." },
        { title: "Monitor credit", description: "Refresh the Apify monthly credit card below after saving." },
      ],
      footer: (
        <ApifyUsagePanel
          usage={{
            available: true,
            maxMonthlyUsageUsd: 5,
            currentMonthlyUsageUsd: 2.45,
            remainingMonthlyUsageUsd: 2.55,
            monthlyUsageCycleEnd: "2027-01-01T00:00:00Z",
          }}
          loading={false}
          labels={apifyLabels}
          onRefresh={() => console.log("Refresh Apify usage")}
        />
      ),
      fields: [
        { key: "apifyApiKey", label: "Apify API Key", type: "password", placeholder: "apify_api_..." },
      ],
    },
    {
      id: "cloudinary",
      name: "Cloudinary",
      category: "media",
      categoryLabel: "Media & Storage",
      description: "Cloud image hosting, client logos, and media asset transformations.",
      brandColor: "#3448C5",
      logo: <CloudinaryLogo size={36} />,
      dashboardUrl: "https://console.cloudinary.com/console",
      dashboardLabel: "Open Cloudinary",
      credentialKeys: ["cloudinaryCloudName", "cloudinaryApiKey"],
      requiredFields: ["Cloud Name", "Cloudinary API Key", "Cloudinary API Secret"],
      securityNote: "Keep the API Secret server-side; use the same product environment.",
      steps: [
        { title: "Open Console", description: "Select the Cloudinary product environment for this client." },
        { title: "Copy API credentials", description: "Paste Cloud Name, API Key, and API Secret below." },
        { title: "Verify upload", description: "Save settings and test uploading a client logo in Company Profile." },
      ],
      fields: [
        { key: "cloudinaryCloudName", label: "Cloud Name", type: "text", placeholder: "my-cloud-name" },
        { key: "cloudinaryApiKey", label: "Cloudinary API Key", type: "password", placeholder: "API Key" },
        { key: "cloudinaryApiSecret", label: "Cloudinary API Secret", type: "password", placeholder: "API Secret" },
      ],
    },
    {
      id: "github",
      name: "GitHub Support",
      category: "data",
      categoryLabel: "Support & Issues",
      description: "Open and track project support tickets directly as GitHub Issues using a scoped PAT.",
      brandColor: "#181717",
      logo: <GitHubLogo size={36} />,
      dashboardUrl: "https://github.com/settings/tokens",
      dashboardLabel: "Open GitHub Tokens",
      credentialKeys: ["githubToken", "githubOwner", "githubRepo"],
      requiredFields: ["GitHub Personal Access Token"],
      securityNote: "Use a fine-grained PAT scoped strictly to Issues (Read/Write) on the target repository.",
      steps: [
        { title: "Create fine-grained PAT", description: "Go to GitHub → Settings → Developer settings → Fine-grained tokens." },
        { title: "Scope repository", description: "Grant Issues read/write access only to the support repository." },
        { title: "Set repo details", description: "Enter the repository owner and name below so Support Tickets can open issues." },
      ],
      footer: (
        <IntegrationUsageCard
          title="GitHub REST API rate limit"
          description="Live rate-limit status checked via githubSupportIntegrationService.getRateLimit()."
          usage={{
            available: true,
            value: "5,000",
            valueLabel: "requests / hour (authenticated PAT)",
            summary: "Resets every 60 minutes",
            remainingPercent: 98,
            details: [
              { label: "Core API", value: "5,000 req/hr" },
              { label: "Service", value: "githubSupportIntegrationService.ts" },
            ],
          }}
          loading={false}
          emptyMessage="Save a GitHub token above to check live rate limits."
          unavailableMessage="GitHub rate limit check unavailable."
          emptyValue="—"
          loadingAriaLabelTemplate="Loading {title}"
          refreshLabel="Refresh GitHub rate limit"
          remainingAriaLabelTemplate="{percent}% remaining"
          onRefresh={() => console.log("Refresh GitHub rate limit")}
        />
      ),
      fields: [
        { key: "githubToken", label: "GitHub Personal Access Token", type: "password", placeholder: "github_pat_..." },
        { key: "githubOwner", label: "Repository Owner", type: "text", placeholder: "e.g. my-org" },
        { key: "githubRepo", label: "Repository Name", type: "text", placeholder: "e.g. opscards-support" },
      ],
    },
    {
      id: "countrystatecity",
      name: "CountryStateCity",
      category: "data",
      categoryLabel: "Locations & Geo Data",
      description: "All 250 countries, states/provinces, and cities with 7-day caching to protect the 100/day quota.",
      brandColor: "#10B981",
      logo: <CountryStateCityLogo size={36} />,
      dashboardUrl: "https://countrystatecity.in/",
      dashboardLabel: "Open CountryStateCity",
      credentialKeys: ["cscApiKey"],
      requiredFields: ["CountryStateCity API Key"],
      steps: [
        { title: "Generate API key", description: "Sign up at countrystatecity.in and copy your API key (100 req/day free community plan)." },
        { title: "Paste & save", description: "Paste the key below. All responses are cached for 7 days in localStorage + memory." },
        { title: "Load on demand", description: "In Company Profile → Operational Countries, load all countries, states, and cities only when clicked." },
      ],
      footer: (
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
          cachedEntries={0}
          onRefresh={() => console.log("Refresh CountryStateCity quota")}
        />
      ),
      fields: [
        { key: "cscApiKey", label: "CountryStateCity API Key", type: "password", placeholder: "X-CSCAPI-KEY" },
      ],
    },
    {
      id: "giphy",
      name: "GIPHY",
      category: "media",
      categoryLabel: "GIFs & Media Search",
      description: "Search and attach trending or keyword GIFs inside Chat & Discussions.",
      brandColor: "#9933FF",
      logo: <GiphyLogo size={36} />,
      dashboardUrl: "https://developers.giphy.com/dashboard/",
      dashboardLabel: "Open GIPHY Dashboard",
      credentialKeys: ["giphyApiKey"],
      requiredFields: ["GIPHY API Key"],
      steps: [
        { title: "Create GIPHY app", description: "Sign in to developers.giphy.com and create a Web API app." },
        { title: "Copy API key", description: "Paste the API key below (beta keys allow 100 requests/hour)." },
        { title: "Use in Chat", description: "The Chat composer uses this key to search and insert GIFs." },
      ],
      footer: (
        <IntegrationUsageCard
          title="GIPHY API rate limits"
          description="Hourly request allowance for GIF search & trending endpoints. GIPHY does not expose a live balance endpoint; view live analytics in the GIPHY Developer Dashboard."
          usage={{
            available: true,
            value: 86,
            valueLabel: "requests remaining this hour",
            summary: "14 used of 100 hourly calls (Beta key)",
            remainingPercent: 86,
            details: [
              { label: "Tier", value: "Beta (100 req / hr)" },
              { label: "Endpoints", value: "Search · Trending" },
              { label: "Content rating", value: "G (General)" },
              { label: "Default limit", value: "12 GIFs / request" },
            ],
          }}
          loading={false}
          emptyMessage="Save a GIPHY API key above to enable GIF search in Chat."
          unavailableMessage="GIPHY usage is unavailable. View live metrics in the GIPHY Developer Dashboard."
          emptyValue="—"
          loadingAriaLabelTemplate="Loading {title}"
          refreshLabel="Refresh GIPHY usage"
          remainingAriaLabelTemplate="{percent}% remaining"
          onRefresh={() => console.log("Refresh GIPHY usage")}
        />
      ),
      fields: [
        { key: "giphyApiKey", label: "GIPHY API Key", type: "password", placeholder: "GIPHY API key" },
      ],
    },
  ],
  initialValues: {
    clientId: 101,
    name: "Northstar Retail Group",
    description: "Multi-channel retail logistics and storefront platform serving wholesale and DTC accounts.",
    supportEmail: "support@northstarretailgroup.example",
    website: "https://www.northstarretailgroup.example",
    supportPhone: "+1 (312) 555-2100",
    logoUrl: "/clients/northstar.svg",
    operatingCountries: ["United States", "Canada"],
    serviceableAreas: [
      {
        country: "United States",
        countryCode: "US",
        states: [
          {
            state: "Texas",
            stateCode: "TX",
            cities: [
              { city: "Austin", zipCodes: ["78701", "78702", "78704"] },
              { city: "Dallas", zipCodes: ["75201", "75202"] },
            ],
          },
          {
            state: "California",
            stateCode: "CA",
            cities: [{ city: "San Francisco", zipCodes: ["94105", "94107"] }],
          },
        ],
      },
      {
        country: "Canada",
        countryCode: "CA",
        states: [
          {
            state: "Ontario",
            stateCode: "ON",
            cities: [{ city: "Toronto", zipCodes: ["M5V 2T6", "M5H 2N2"] }],
          },
        ],
      },
    ],
    notes: "Production client setup managed by the SimpliShelf operations team.",
    credentials: {
      stripePublishableKey: "pk_test_51NorthstarDemoKey00001",
      stripeSecretKey: "",
      brevoApiKey: "xkeysib-northstar-demo-key",
      brevoEmailAddress: "ops@northstarretailgroup.example",
      pingramApiKey: "pingram_sk_northstar_demo",
      apifyApiKey: "apify_api_northstar_demo",
      groqApiKey: "gsk_northstar_demo_key",
      shippoApiKey: "shippo_test_northstar_demo",
      razorpayLimit: 50000,
    },
    addresses: [
      {
        addressId: 1,
        addressType: "OFFICE",
        nameOnAddress: "Northstar Corporate Reception",
        emailOnAddress: "hq@northstarretailgroup.example",
        phoneOnAddress: "+1 (415) 555-0101",
        streetAddress: "400 Market Street",
        streetAddress2: "Suite 210",
        city: "San Francisco",
        state: "CA",
        postalCode: "94105",
        country: "United States",
        countryCode: "US",
        isPrimary: true,
      },
      {
        addressId: 2,
        addressType: "WAREHOUSE",
        nameOnAddress: "Central Receiving Desk",
        emailOnAddress: "receiving.austin@northstarretailgroup.example",
        phoneOnAddress: "+1 (512) 555-0214",
        streetAddress: "8800 Industrial Pkwy",
        streetAddress2: "Dock 4",
        city: "Austin",
        state: "TX",
        postalCode: "78701",
        country: "United States",
        countryCode: "US",
        isPrimary: false,
      },
    ],
  },
  testData: {
    name: "Northstar Retail Group",
    description: "A no-fuss inventory management and custom-branded storefront platform for growing businesses.",
    supportEmail: "support@northstarretailgroup.example",
    website: "https://www.northstarretailgroup.example",
    supportPhone: "+1 (312) 555-2100",
    operatingCountries: ["United States", "Canada"],
    notes: "Client test configuration populated for integration verification.",
    credentials: {
      stripePublishableKey: "pk_test_demo12345",
      stripeSecretKey: "sk_test_demo12345",
      stripeWebhookSecret: "whsec_demo12345",
      razorpayApiKey: "rzp_test_demo12345",
      razorpayApiSecret: "rzp_secret_demo12345",
      merchantId: "merchant_demo12345",
      razorpayLimit: 50000,
      paypalClientId: "paypal_test_client_demo",
      paypalSecretKey: "paypal_test_secret_demo",
      paypalSandboxUrl: "https://sandbox.paypal.com",
      paypalSandboxRegion: "US",
      paypalEmail: "sandbox@northstarretailgroup.example",
      paypalPassword: "PayPalTest@2026",
      brevoApiKey: "xkeysib-demo-key-placeholder",
      brevoEmailAddress: "ops@northstarretailgroup.example",
      pingramApiKey: "pingram_sk_demo12345",
      shipRocketEmail: "shipping@northstarretailgroup.example",
      shipRocketPassword: "ShipTest@2026",
      shippoApiKey: "shippo_test_demo12345",
      insuranceApiIdentifier: "figural_id_demo",
      insuranceApiSecret: "figural_secret_demo",
      groqApiKey: "gsk_demo12345",
      geminiApiKey: "gemini_demo12345",
      apifyApiKey: "apify_api_demo12345",
      cloudinaryCloudName: "northstar-demo",
      cloudinaryApiKey: "123456789012345",
      cloudinaryApiSecret: "cld_secret_demo12345",
    },
  },
  features: [
    { featureCode: "ORDERS", featureName: "Orders & Purchase Orders", featurePlatform: "ADMIN", description: "Manage customer orders, approvals, and purchase orders.", enabled: true, isActive: true },
    { featureCode: "SHIPMENTS", featureName: "Shipments & Carrier Labels", featurePlatform: "ADMIN", description: "Generate shipping labels and track multi-carrier parcels.", enabled: true, isActive: true, requiredFeatureCodes: ["ORDERS"] },
    { featureCode: "LEADS", featureName: "CRM Leads & Prospect Finder", featurePlatform: "ADMIN", description: "Apify prospect scraping, outreach, and B2B lead pipeline.", enabled: true, isActive: true },
    { featureCode: "AI_ASSISTANT", featureName: "Workspace AI Assistant", featurePlatform: "ADMIN", description: "Groq & Gemini powered assistant inside the admin workspace.", enabled: false, isActive: true },
    { featureCode: "STOREFRONT_CHECKOUT", featureName: "Hosted Storefront Checkout", featurePlatform: "STOREFRONT", description: "Enable Stripe, PayPal, and Razorpay hosted checkouts.", enabled: true, isActive: true, requiredFeatureCodes: ["ORDERS"] },
    { featureCode: "STOREFRONT_ADDRESS_BOOK", featureName: "Customer Address Book", featurePlatform: "STOREFRONT", description: "Allow shoppers to save and manage multiple delivery addresses.", enabled: true, isActive: true },
    { featureCode: "STOREFRONT_CHAT", featureName: "Storefront Live Support Chat", featurePlatform: "STOREFRONT", description: "Real-time chat widget connecting shoppers to support agents.", enabled: false, isActive: true },
  ],
  testId: "showcase-company-settings-form",
};
