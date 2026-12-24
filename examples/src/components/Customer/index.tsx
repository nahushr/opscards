import ClientLandingPageExample from "./components/ClientLandingPageExample";
import clientLandingPageCode from "./components/ClientLandingPageExample.tsx?raw";
import { sampleLandingClients } from "./data/clientlandingpage-data";
import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";
import { buildCustomerLeadsDashboard } from "../executiveDashboardsDataPart2";
import { makeMcpGuide } from "../mcpGuides";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { mockContactedProspectService, mockLeadService } from "../../mockservices";
import {
  addEditLeadApiDoc,
  clientCardApiDoc,
  googleMapsDetailsApiDoc,
  leadsGridApiDoc,
  prospectLocationHoursCardApiDoc,
  prospectFinderSearchPanelApiDoc,
  reachedOutLeadsGridApiDoc,
  viewLeadDetailsApiDoc,
} from "./apiDoc";
import {
  LEADS_GRID_API_ENDPOINTS,
  leadsGridProps,
  addEditLeadProps,
  businessDetailsCardProps,
  horizontalClientCardProps,
  verticalClientCardProps,
  googleMapsDetailsProps,
  prospectLocationHoursCardProps,
  prospectReviewsDiscoveryCardProps,
  sentEmailCardProps,
  sentSmsCardProps,
  companyLeadsCardProps,
  prospectReachOutEmailProps,
  prospectReachOutSmsProps,
  prospectFinderSearchPanelProps,
  viewLeadDetailsProps,
  companySettingsFormProps,
} from "./data";

import LeadsGridExample from "./components/LeadsGridExample";
import ViewLeadDetailsExample from "./components/ViewLeadDetailsExample";
import AddEditLeadExample from "./components/AddEditLeadExample";
import CompanySettingsFormExample from "./components/CompanySettingsFormExample";
import ClientCardExample from "./components/ClientCardExample";
import BusinessDetailsCardExample from "./components/BusinessDetailsCardExample";
import GoogleMapsDetailsExample from "./components/GoogleMapsDetailsExample";
import ProspectLocationHoursCardExample from "./components/ProspectLocationHoursCardExample";
import ProspectReviewsDiscoveryCardExample from "./components/ProspectReviewsDiscoveryCardExample";
import SentEmailCardExample from "./components/SentEmailCardExample";
import SentSmsCardExample from "./components/SentSmsCardExample";
import CompanyLeadsCardExample from "./components/CompanyLeadsCardExample";
import CompanyIntegrationsCardExample from "./components/CompanyIntegrationsCardExample";
import CompanyProfileCardExample from "./components/CompanyProfileCardExample";
import CompanyAddressesCardExample from "./components/CompanyAddressesCardExample";
import CompanyFeaturesCardExample from "./components/CompanyFeaturesCardExample";
import ProspectReachOutEmailExample from "./components/ProspectReachOutEmailExample";
import ProspectReachOutSmsExample from "./components/ProspectReachOutSmsExample";
import ProspectFinderSearchPanelExample from "./components/ProspectFinderSearchPanelExample";
import ReachedOutLeadsGridExample from "./components/ReachedOutLeadsGridExample";

import leadsGridCode from "./components/LeadsGridExample.tsx?raw";
import viewLeadDetailsCode from "./components/ViewLeadDetailsExample.tsx?raw";
import addEditLeadCode from "./components/AddEditLeadExample.tsx?raw";
import companySettingsFormCode from "./components/CompanySettingsFormExample.tsx?raw";
import clientCardCode from "./components/ClientCardExample.tsx?raw";
import businessDetailsCardCode from "./components/BusinessDetailsCardExample.tsx?raw";
import googleMapsDetailsCode from "./components/GoogleMapsDetailsExample.tsx?raw";
import prospectLocationHoursCardCode from "./components/ProspectLocationHoursCardExample.tsx?raw";
import prospectReviewsDiscoveryCardCode from "./components/ProspectReviewsDiscoveryCardExample.tsx?raw";
import sentEmailCardCode from "./components/SentEmailCardExample.tsx?raw";
import sentSmsCardCode from "./components/SentSmsCardExample.tsx?raw";
import companyLeadsCardCode from "./components/CompanyLeadsCardExample.tsx?raw";
import companyIntegrationsCardCode from "./components/CompanyIntegrationsCardExample.tsx?raw";
import companyProfileCardCode from "./components/CompanyProfileCardExample.tsx?raw";
import companyAddressesCardCode from "./components/CompanyAddressesCardExample.tsx?raw";
import companyFeaturesCardCode from "./components/CompanyFeaturesCardExample.tsx?raw";
import prospectReachOutEmailCode from "./components/ProspectReachOutEmailExample.tsx?raw";
import prospectReachOutSmsCode from "./components/ProspectReachOutSmsExample.tsx?raw";
import prospectFinderSearchPanelCode from "./components/ProspectFinderSearchPanelExample.tsx?raw";
import reachedOutLeadsGridCode from "./components/ReachedOutLeadsGridExample.tsx?raw";

export const customerComponents: ComponentDoc[] = [
  {
    id: "customer-leads-executive-dashboard",
    name: "CustomerLeadsExecutiveDashboard",
    category: "Customer",
    description: "Executive customer and lead dashboard showing recorded lifetime value and repeat orders, current pipeline stages, source and owner coverage, and target-account company revenue.",
    tags: ["Dashboard", "Executive", "Customers", "Leads", "LTV", "Pipeline"],
    props: [{ name: "config", type: "ExecutiveDashboardConfig", required: true, description: "Prop-driven customer-value, lead-stage, source, owner, and target-account snapshot computed from customer and lead records." }],
    dataPreview: buildCustomerLeadsDashboard(),
    code: `import ClientLandingPageExample from "./components/ClientLandingPageExample";
import clientLandingPageCode from "./components/ClientLandingPageExample.tsx?raw";
import { sampleLandingClients } from "./data/clientlandingpage-data";
import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";\nimport { buildCustomerLeadsDashboard } from "../executiveDashboardsDataPart2";\n\nexport default function CustomerLeadsExecutiveDashboard() {\n  return <ExecutiveDashboardView config={buildCustomerLeadsDashboard()} />;\n}`,
    render: () => <ExecutiveDashboardView config={buildCustomerLeadsDashboard()} />,
  },
  {
    id: "client-landing-page",
    name: "ClientLandingPage",
    category: "Customer",
    description: "Directory landing page displaying 100 searchable client cards with status filters and SuperDataGrid-style pagination.",
    tags: ["Clients", "Directory", "Landing Page", "Search", "Pagination"],
    props: [
      { name: "clients", type: "readonly ClientCardData[]", required: true, description: "Array of client card records displayed in the paginated directory." },
      { name: "defaultPageSize", type: "number", required: false, default: "12", description: "Initial number of client cards shown per page." },
      { name: "pageSizeOptions", type: "readonly number[]", required: false, default: "[9, 12, 24, 48, 100]", description: "Available page size options in the SuperDataGrid-style pagination bar." },
      { name: "showStatusFilter", type: "boolean", required: false, default: "true", description: "Show status filter pills next to the search bar." },
      { name: "onClientClick", type: "(client: ClientCardData) => void", required: false, description: "Called when a user clicks a client card." },
    ],
    dataPreview: { clients: sampleLandingClients.slice(0, 6), totalClients: sampleLandingClients.length },
    code: clientLandingPageCode,
    render: () => <ClientLandingPageExample />,
  },
  {
    ...clientCardApiDoc,
    category: "Customer",
    dataPreview: { verticalClientCardProps, horizontalClientCardProps },
    code: clientCardCode,
    render: () => <ClientCardExample />,
  },
  {
    id: "business-details-card",
    name: "BusinessDetailsCard",
    category: "Customer",
    description: "Full business profile and status card combining logo identity, descriptions, categories, claimed/closed/listing status chips, search rank, inline Google Maps metadata, and social links.",
    tags: ["Business", "Profile", "Google Maps", "Customer", "Leads"],
    props: [
      { name: "data", type: "ClientCardData", required: true, description: "Business identity, descriptions, categories, social links, and businessProfile metadata." },
      { name: "layout", type: '"vertical" | "horizontal"', required: false, default: '"vertical"', description: "Card orientation layout." },
      { name: "websiteAsIcon", type: "boolean", required: false, description: "Render the website link alongside social media icons." },
    ],
    dataPreview: { ...businessDetailsCardProps },
    code: businessDetailsCardCode,
    render: () => <BusinessDetailsCardExample />,
  },
  {
    ...googleMapsDetailsApiDoc,
    category: "Customer",
    dataPreview: { ...googleMapsDetailsProps },
    code: googleMapsDetailsCode,
    render: () => <GoogleMapsDetailsExample />,
  },
  {
    ...prospectLocationHoursCardApiDoc,
    category: "Customer",
    dataPreview: { ...prospectLocationHoursCardProps },
    code: prospectLocationHoursCardCode,
    render: () => <ProspectLocationHoursCardExample />,
  },
  {
    id: "prospect-reviews-discovery-card",
    name: "ProspectReviewsDiscoveryCard",
    category: "Customer",
    description: "Reviews and discovery card with hero rating breakdown (5★ → 1★ bars), review/place/image topic chips, people also search, recent reviews, Q&A, updates, web results, and social profiles.",
    tags: ["Reviews", "Ratings", "Discovery", "Google Maps", "Customer"],
    props: [
      { name: "data", type: "ProspectReviewsDiscoveryData", required: true, description: "Rating distribution, tags, reviews, Q&A, updates, web results, social profiles, image count, and scraped timestamp." },
      { name: "layout", type: '"grid" | "modal" | "showcase"', required: false, default: '"grid"', description: "Card density and shadow layout mode." },
    ],
    dataPreview: { ...prospectReviewsDiscoveryCardProps },
    code: prospectReviewsDiscoveryCardCode,
    render: () => <ProspectReviewsDiscoveryCardExample />,
  },
  {
    id: "sent-email-card",
    name: "SentEmailCard",
    category: "Customer",
    description: "Clean OpsCards-themed card displaying a sent outreach email with status chip, recipient, timestamp, subject, and sanitized HTML or plain-text body.",
    tags: ["Email", "Outreach", "Communication", "Customer", "Leads"],
    props: [
      { name: "data", type: "SentEmailCardData", required: true, description: "Sent email payload (`recipient`, `subject`, `content`, `sentAt`, `status`)." },
      { name: "formatDate", type: "(date: string | Date) => string", required: false, description: "Optional custom timestamp formatter." },
    ],
    dataPreview: { ...sentEmailCardProps },
    code: sentEmailCardCode,
    render: () => <SentEmailCardExample />,
  },
  {
    id: "sent-sms-card",
    name: "SentSmsCard",
    category: "Customer",
    description: "Clean OpsCards-themed card displaying a sent outreach SMS message bubble with status chip, phone number with country flag, and timestamp.",
    tags: ["SMS", "Phone", "Outreach", "Communication", "Customer", "Leads"],
    props: [
      { name: "data", type: "SentSmsCardData", required: true, description: "Sent SMS payload (`recipient`, `countryCode`, `content`, `sentAt`, `status`)." },
      { name: "formatDate", type: "(date: string | Date) => string", required: false, description: "Optional custom timestamp formatter." },
    ],
    dataPreview: { ...sentSmsCardProps },
    code: sentSmsCardCode,
    render: () => <SentSmsCardExample />,
  },
  {
    id: "company-leads-card",
    name: "CompanyLeadsCard",
    category: "Customer",
    description: "Searchable, paginated list of compact expandable company lead cards with avatars, stage/role chips, colored tags, assigned owner pills, extra details, and nested lead addresses. Search matches name, email, phone (including digits-only), tags/labels, title, stage, source, seniority, department, LinkedIn, assigned user, and all address fields.",
    tags: ["Leads", "Search", "Contacts", "Addresses", "Customer"],
    props: [
      { name: "leads", type: "readonly ViewLeadContact[]", required: true, description: "Array of lead contacts to display." },
      { name: "markFirstAsPrimary", type: "boolean", required: false, default: "true", description: "Show a Primary chip on the first lead." },
      { name: "pageSize", type: "number", required: false, default: "24", description: "Initial visible lead count and increment for Show more." },
      { name: "searchPlaceholder", type: "string", required: false, description: "Placeholder text for the search input." },
      { name: "addressBookLabels", type: "StorefrontAddressBookCardLabels", required: false, description: "Optional labels passed to nested address book cards." },
    ],
    dataPreview: { leadCount: companyLeadsCardProps.leads.length, sampleLead: companyLeadsCardProps.leads[0] },
    code: companyLeadsCardCode,
    render: () => <CompanyLeadsCardExample />,
  },
  {
    id: "company-integrations-card",
    name: "CompanyIntegrationsCard",
    category: "Customer",
    description: "Standalone Third-Party Integrations directory & credential configuration card extracted from CompanySettingsForm, with brand SVG logos, category filters, setup steps, masked inputs, and live usage/model panels.",
    tags: ["Integrations", "API Keys", "Settings", "Customer"],
    props: [
      { name: "integrations", type: "readonly CompanyIntegrationDefinition[]", required: false, description: "Caller-supplied integration configs including `logo`, `fields`, `steps`, and `footer` usage panels." },
      { name: "categories", type: "readonly CompanyIntegrationCategoryOption[]", required: false, description: "Category filter chips for the directory." },
      { name: "initialValues", type: "Partial<CompanySettingsValues>", required: false, description: "Initial values and `credentials` map." },
      { name: "onSave", type: "(values: CompanySettingsValues) => void | Promise<void>", required: false, description: "Called when settings are saved." },
    ],
    dataPreview: { integrationCount: companySettingsFormProps.integrations?.length ?? 0 },
    code: companyIntegrationsCardCode,
    render: () => <CompanyIntegrationsCardExample />,
  },
  {
    id: "company-profile-card",
    name: "CompanyProfileCard",
    category: "Customer",
    description: "Standalone Company Profile, logo upload, Operational Countries (Country -> State -> Cities -> bulk USPS Zip Codes with infinite scroll), and Internal notes card extracted from CompanySettingsForm.",
    tags: ["Profile", "Countries", "Zip Codes", "Settings", "Customer"],
    props: [
      { name: "initialValues", type: "Partial<CompanySettingsValues>", required: false, description: "Initial company details, operating countries, serviceable areas, and notes." },
      { name: "onLoadCountries", type: "() => Promise<readonly CompanyLocationCountryOption[]>", required: false, description: "Lazy loader for all 250+ countries." },
      { name: "onLoadStates", type: "(countryCode: string, countryName: string) => Promise<readonly CompanyLocationStateOption[]>", required: false, description: "Lazy loader for all states of a country." },
      { name: "onLoadCities", type: "(countryCode: string, stateCode: string, stateName: string) => Promise<readonly string[]>", required: false, description: "Lazy loader for cities of a state." },
      { name: "onLoadStateZipCodes", type: "(countryCode: string, stateCode: string, stateName: string) => Promise<Record<string, string[]>>", required: false, description: "Bulk loader for all official USPS zip codes in a state." },
    ],
    dataPreview: { name: companySettingsFormProps.initialValues?.name, operatingCountries: companySettingsFormProps.initialValues?.operatingCountries },
    code: companyProfileCardCode,
    render: () => <CompanyProfileCardExample />,
  },
  {
    id: "company-addresses-card",
    name: "CompanyAddressesCard",
    category: "Customer",
    description: "Standalone Addresses & Locations card extracted from CompanySettingsForm, reusing StorefrontAddressBookCard and the shared PolyForm FieldType.Address modal for add & edit.",
    tags: ["Addresses", "Locations", "Settings", "Customer"],
    props: [
      { name: "initialValues", type: "Partial<CompanySettingsValues>", required: false, description: "Initial saved addresses list." },
      { name: "addressBookLabels", type: "StorefrontAddressBookCardLabels", required: false, description: "Optional labels for StorefrontAddressBookCard." },
      { name: "onSave", type: "(values: CompanySettingsValues) => void | Promise<void>", required: false, description: "Called when settings are saved." },
    ],
    dataPreview: { addressCount: companySettingsFormProps.initialValues?.addresses?.length ?? 0 },
    code: companyAddressesCardCode,
    render: () => <CompanyAddressesCardExample />,
  },
  {
    id: "company-features-card",
    name: "CompanyFeaturesCard",
    category: "Customer",
    description: "Standalone Admin & Storefront Features toggle card extracted from CompanySettingsForm, with automatic dependency selection and locking.",
    tags: ["Features", "Flags", "Settings", "Customer"],
    props: [
      { name: "features", type: "readonly CompanySettingsFeatureItem[]", required: false, description: "Admin and storefront feature flag definitions with optional `requiredFeatureCodes`." },
      { name: "initialValues", type: "Partial<CompanySettingsValues>", required: false, description: "Initial `enabledFeatureCodes`." },
      { name: "onSave", type: "(values: CompanySettingsValues) => void | Promise<void>", required: false, description: "Called when settings are saved." },
    ],
    dataPreview: { featureCount: companySettingsFormProps.features?.length ?? 0 },
    code: companyFeaturesCardCode,
    render: () => <CompanyFeaturesCardExample />,
  },
  {
    id: "prospect-reach-out-email",
    name: "ProspectReachOutEmail",
    category: "Customer",
    description: "Standalone PolyForm email composer with subject field, rich text editor, inline error banner, and loading submit button.",
    tags: ["Email", "Form", "PolyForm", "Outreach", "Customer"],
    props: [
      { name: "onSend", type: "(values: ProspectReachOutEmailValues) => void | Promise<void>", required: true, description: "Called when the email form is submitted." },
      { name: "defaultSubject", type: "string", required: false, description: "Initial subject line value." },
      { name: "defaultHtmlContent", type: "string", required: false, description: "Initial HTML body content." },
    ],
    dataPreview: { ...prospectReachOutEmailProps },
    code: prospectReachOutEmailCode,
    render: () => <ProspectReachOutEmailExample />,
  },
  {
    id: "prospect-reach-out-sms",
    name: "ProspectReachOutSms",
    category: "Customer",
    description: "Standalone PolyForm SMS composer with textarea, live character and GSM-7 segment counter, inline error banner, and loading submit button.",
    tags: ["SMS", "Form", "PolyForm", "Outreach", "Customer"],
    props: [
      { name: "onSend", type: "(values: ProspectReachOutSmsValues) => void | Promise<void>", required: true, description: "Called when the SMS form is submitted." },
      { name: "defaultMessage", type: "string", required: false, description: "Initial SMS message text." },
    ],
    dataPreview: { ...prospectReachOutSmsProps },
    code: prospectReachOutSmsCode,
    render: () => <ProspectReachOutSmsExample />,
  },
  {
    ...reachedOutLeadsGridApiDoc,
    category: "Customer",
    dataPreview: {
      rowCount: mockContactedProspectService.getAllRowsSnapshot().length,
      sampleRow: mockContactedProspectService.getAllRowsSnapshot()[0],
      endpoint: "/api/v1/prospects/reached-out/search",
    },
    code: reachedOutLeadsGridCode,
    render: () => <ReachedOutLeadsGridExample />,
  },
  {
    ...prospectFinderSearchPanelApiDoc,
    category: "Customer",
    dataPreview: { ...prospectFinderSearchPanelProps },
    code: prospectFinderSearchPanelCode,
    render: () => <ProspectFinderSearchPanelExample />,
  },
  {
    ...leadsGridApiDoc,
    category: "Customer",
    dataPreview: {
      ...leadsGridProps,
      endpoints: LEADS_GRID_API_ENDPOINTS,
      activeViews: mockLeadService.getInitialViews(),
      sampleLeadRow: mockLeadService.getAllRowsSnapshot()[0],
    },
    code: leadsGridCode,
    render: () => <LeadsGridExample />,
  },
  {
    ...viewLeadDetailsApiDoc,
    category: "Customer",
    dataPreview: { ...viewLeadDetailsProps },
    code: viewLeadDetailsCode,
    render: () => <ViewLeadDetailsExample />,
  },
  {
    ...addEditLeadApiDoc,
    category: "Customer",
    dataPreview: { ...addEditLeadProps },
    code: addEditLeadCode,
    render: () => <AddEditLeadExample />,
  },
  {
    id: "company-settings-form",
    name: "CompanySettingsForm",
    category: "Customer",
    description: "Fully prop-driven company settings & third-party integrations form adapted from UltimateCompany-2. Every integration (logos, setup guides, fields, usage/model footer panels), category, tab, label, address type, country, and feature flag is supplied via props with zero hardcoded providers or assumptions.",
    tags: ["Settings", "Integrations", "API Keys", "Client", "Features", "Customer"],
    props: [
      { name: "integrations", type: "readonly CompanyIntegrationDefinition[]", required: false, description: "Caller-supplied integration configs including `logo`, `fields`, `steps`, `setupGuide`, and `footer` usage panels." },
      { name: "categories", type: "readonly CompanyIntegrationCategoryOption[]", required: false, description: "Category filter chips for the integration directory." },
      { name: "initialValues", type: "Partial<CompanySettingsValues>", required: false, description: "Initial company profile, `credentials` map, addresses, and enabled feature codes." },
      { name: "features", type: "readonly CompanySettingsFeatureItem[]", required: false, description: "Admin & storefront feature definitions with optional `requiredFeatureCodes`." },
      { name: "labels", type: "CompanySettingsLabels", required: false, description: "Override every label, heading, placeholder, tab title, and toast message." },
      { name: "visibleTabs", type: 'readonly ("integrations" | "profile" | "addresses" | "features" | "support")[]', required: false, description: "Control which tabs are rendered and in what order." },
      { name: "supportTabContent", type: "ReactNode", required: false, description: "Optional content rendered inside the Support tab (e.g. SupportGrid)." },
      { name: "onSave", type: "(values: CompanySettingsValues) => void | Promise<void>", required: false, description: "Called when settings are saved." },
    ],
    dataPreview: { ...companySettingsFormProps },
    code: companySettingsFormCode,
    render: () => <CompanySettingsFormExample />,
  },
];

export const customerCategory: FeatureGroup = {
  id: "Customer",
  name: "Customer/Leads",
  icon: "user",
  badge: `${customerComponents.length} Cards`,
  description: "Customer accounts, storefronts, CRM leads, and prospect discovery.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "customers",
    "opscards-customers",
    "Customer/Leads covers company settings, third-party integrations, CRM leads, prospects, customer LTV accounts, and executive pipeline analytics. Connect AI to Customer/Leads only (--scope customers) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: customerComponents,
};
