import type {
  ClientCardProps,
  ClientCardData,
  ClientCardLabels,
  StorefrontAddressBookCardData,
  StorefrontTemplateCardData,
  SupportTicketCardLabels,
  SupportTicketCardData,
  SupportTicketCardProps,
  StorefrontTemplateCardProps,
} from "@simplishelf/opscards";
import { createElement } from "react";
import { toast } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import SupportAgentOutlined from "@mui/icons-material/SupportAgentOutlined";

export const sampleClientCardLabels: Partial<ClientCardLabels> = {
  cardAriaTemplate: "{name}{selectedSuffix}",
  selectedAriaSuffix: ", selected",
};

export const sampleStorefrontTemplates: readonly StorefrontTemplateCardData[] = [
  {
    id: "northstar-spring",
    title: "Northstar Spring Collection",
    website: "northstar-spring.surge.sh",
    websiteUrl: "https://northstar-spring.surge.sh",
    statusLabel: "Deployed",
    statusColor: "#15803d",
  },
  {
    id: "northstar-outlet",
    title: "Northstar Outlet",
    website: "northstar-outlet.surge.sh",
    websiteUrl: "https://northstar-outlet.surge.sh",
    statusLabel: "Draft",
    statusColor: "#64748b",
  },
];

export const sampleClient: ClientCardData = {
  id: "northstar-retail",
  name: "Northstar Retail Group",
  clientCode: "DEMO CLIENT · NS-2048",
  description: "Illustrative retail client profile with sample company and contact information.",
  employees: 40,
  annualRevenue: "$450,000",
  fax: "+1 (800) 555-1000",
  faxCountryCode: "US",
  website: "https://www.northstarretailgroup.example",
  phone: "+1 (312) 555-2100",
  phoneCountryCode: "US",
  email: "marcus.vance@northstarretailgroup.example",
  industry: "Apparel & Retail Logistics",
  location: "Austin, TX · 14 Outlets",
  status: "Healthy",
  plan: "Enterprise Plus",
  accentColor: "#2e6947",
  logoUrl: "/clients/northstar.svg",
  logoAlt: "Northstar Retail Group logo",
  socialLinks: {
    linkedin: "https://www.linkedin.com/company/northstar-retail-group",
    instagram: "https://www.instagram.com/northstarretailgroup/",
    facebook: "https://www.facebook.com/northstarretailgroup/",
    x: "https://x.com/northstarretail",
    youtube: "https://www.youtube.com/@northstarretail-demo",
  },
  metrics: [
    { label: "Monthly orders", value: "3.2K" },
    { label: "Fulfillment SLA", value: "98.7%" },
    { label: "Retail locations", value: "14" },
  ],
};

export const sampleClients: readonly ClientCardData[] = [
  sampleClient,
  {
    id: "nike",
    name: "Nike",
    clientCode: "DEMO CLIENT · NK-002",
    description: "Illustrative client profile with sample operational metrics.",
    employees: 1200,
    annualRevenue: "$2,400,000,000",
    fax: "+1 (800) 555-2099",
    faxCountryCode: "US",
    website: "https://www.nike.example",
    phone: "+1 (800) 555-2000",
    phoneCountryCode: "US",
    email: "alex.morgan@nike.example",
    industry: "Athletic footwear & apparel",
    location: "Portland, OR · 16 Fulfillment Hubs",
    status: "Healthy",
    plan: "Enterprise Plus",
    accentColor: "#111827",
    logoUrl: "/clients/nike.svg",
    logoAlt: "Nike logo",
    socialLinks: {
      linkedin: "https://www.linkedin.com/company/nike-demo",
      instagram: "https://www.instagram.com/nike.demo/",
      facebook: "https://www.facebook.com/nike.demo/",
      x: "https://x.com/nike_demo",
      youtube: "https://www.youtube.com/@nike-demo",
    },
    metrics: [
      { label: "Monthly orders", value: "128K" },
      { label: "Fulfillment SLA", value: "99.5%" },
      { label: "Retail locations", value: "240" },
    ],
  },
  {
    id: "adidas",
    name: "adidas",
    clientCode: "DEMO CLIENT · AD-003",
    description: "Illustrative client profile with sample operational metrics.",
    employees: 740,
    annualRevenue: "$1,900,000,000",
    fax: "+49 911 555-0199",
    faxCountryCode: "DE",
    website: "https://www.adidas.example",
    phone: "+49 911 555-0100",
    phoneCountryCode: "DE",
    email: "lena.hoffmann@adidas.example",
    industry: "Sportswear & sporting goods",
    location: "Herzogenaurach, DE · 12 Fulfillment Hubs",
    status: "Healthy",
    plan: "Growth",
    accentColor: "#111827",
    logoUrl: "/clients/adidas.svg",
    logoAlt: "adidas logo",
    socialLinks: {
      linkedin: "https://www.linkedin.com/company/adidas-demo",
      instagram: "https://www.instagram.com/adidas.demo/",
      facebook: "https://www.facebook.com/adidas.demo/",
      x: "https://x.com/adidas_demo",
      youtube: "https://www.youtube.com/@adidas-demo",
    },
    metrics: [
      { label: "Monthly orders", value: "94.8K" },
      { label: "Fulfillment SLA", value: "99.7%" },
      { label: "Retail locations", value: "180" },
    ],
  },
];

export const verticalClientCardProps: ClientCardProps = {
  data: sampleClients,
  layout: "vertical",
  selectedClientId: "northstar-retail",
  testId: "client-card-vertical-example",
  onClick: (client) => {
    logToShowcaseConsole(`[ClientCard] click: ${client.name} (${client.id})`);
    toast.info(`Selected client ${client.name}`);
  },
};

export const sampleHorizontalClients: readonly ClientCardData[] = [
  {
    id: "alpine-outfitters",
    name: "Alpine Outfitters",
    clientCode: "DEMO CLIENT · AO-1044",
    description: "Outdoor equipment retailer with a growing regional store network.",
    employees: 320,
    annualRevenue: "$72,400,000",
    fax: "+1 (303) 555-0148",
    faxCountryCode: "US",
    website: "https://www.alpineoutfitters.example",
    phone: "+1 (303) 555-0104",
    phoneCountryCode: "US",
    email: "olivia.park@alpineoutfitters.example",
    industry: "Outdoor retail",
    location: "Boulder, CO · 9 stores",
    status: "Healthy",
    plan: "Strategic",
    accentColor: "#256b4a",
    logoUrl: "/clients/alpine.svg",
    logoAlt: "Alpine Outfitters mountain logo",
    socialLinks: {
      linkedin: "https://www.linkedin.com/company/alpine-outfitters-demo",
      instagram: "https://www.instagram.com/alpineoutfitters.demo/",
    },
    metrics: [
      { label: "Monthly orders", value: "18.6K" },
      { label: "Fulfillment SLA", value: "98.8%" },
      { label: "Retail locations", value: "9" },
    ],
  },
  {
    id: "harbor-supply",
    name: "Harbor Supply Co.",
    clientCode: "DEMO CLIENT · BHS-0281",
    description: "Wholesale marine and safety supplier serving Atlantic Canada.",
    employees: 185,
    annualRevenue: "$48,600,000",
    fax: "+1 (902) 555-0191",
    faxCountryCode: "CA",
    website: "https://www.harborsupply.example",
    phone: "+1 (902) 555-0181",
    phoneCountryCode: "CA",
    email: "noah.martin@harborsupply.example",
    industry: "Marine & safety wholesale",
    location: "Halifax, NS · 6 depots",
    status: "Onboarding",
    plan: "Professional",
    accentColor: "#236778",
    logoUrl: "/clients/harbor.svg",
    logoAlt: "Harbor Supply Co. logo",
    socialLinks: {
      linkedin: "https://www.linkedin.com/company/harbor-supply-demo",
      facebook: "https://www.facebook.com/harborsupply.demo/",
    },
    metrics: [
      { label: "Monthly orders", value: "7.2K" },
      { label: "Fulfillment SLA", value: "97.9%" },
      { label: "Service depots", value: "6" },
    ],
  },
  {
    id: "highland-components",
    name: "Highland Components",
    clientCode: "DEMO CLIENT · HC-0937",
    description: "Industrial components distributor supporting manufacturers across the UK.",
    employees: 540,
    annualRevenue: "$126,800,000",
    fax: "+44 20 7946 0367",
    faxCountryCode: "GB",
    website: "https://www.highlandcomponents.example",
    phone: "+44 20 7946 0317",
    phoneCountryCode: "GB",
    email: "amelia.reed@highlandcomponents.example",
    industry: "Industrial distribution",
    location: "Manchester, UK · 11 branches",
    status: "Healthy",
    plan: "Enterprise",
    accentColor: "#6e5a42",
    logoUrl: "/clients/highland.svg",
    logoAlt: "Highland Components mountain logo",
    socialLinks: {
      linkedin: "https://www.linkedin.com/company/highland-components-demo",
      x: "https://x.com/highlandcomponentsdemo",
    },
    metrics: [
      { label: "Monthly orders", value: "24.1K" },
      { label: "Fulfillment SLA", value: "99.1%" },
      { label: "Branches", value: "11" },
    ],
  },
];

export const horizontalClientCardProps: ClientCardProps = {
  data: sampleHorizontalClients,
  layout: "horizontal",
  selectedClientId: "harbor-supply",
  testId: "client-card-horizontal-example",
  onClick: (client) => {
    logToShowcaseConsole(`[ClientCard] click: ${client.name} (${client.id})`);
    toast.info(`Selected client ${client.name}`);
  },
};

export const sampleTickets: readonly (SupportTicketCardData & {
  platform?: string;
  slaDueAt?: string;
  commentCount?: number;
  attachmentCount?: number;
})[] = [
  {
    id: "TKT-4819",
    ticketNumber: "#4819",
    summary: "Urgent: Expedited freight reroute requested for Purchase Order #PO-8819.",
    status: "In Progress",
    priority: "High",
    platform: "Admin Portal",
    slaDueAt: "2026-10-14T16:30:00-04:00",
    commentCount: 7,
    attachmentCount: 3,
    createdAt: "2026-10-14T08:30:00-04:00",
    locale: "en-US",
    timeZone: "America/New_York",
    requester: {
      name: "Sofia Bennett",
      email: "sofia.bennett@example.com",
      phone: "+1 512 555 0194",
      phoneCountryCode: "US",
      avatarUrl: "/avatars/sofia-bennett.svg",
    },
    assignee: "Marcus Vance",
  },
  {
    id: "TKT-4826",
    ticketNumber: "#4826",
    summary: "Payment authorization failed for the replacement shipment.",
    status: "open",
    priority: "urgent",
    platform: "Storefront",
    slaDueAt: "2026-11-10T13:00:00+00:00",
    commentCount: 4,
    attachmentCount: 1,
    createdAt: "2026-11-10T09:15:00+00:00",
    locale: "en-GB",
    timeZone: "Europe/London",
    requester: {
      name: "Oliver Grant",
      email: "oliver.grant@example.co.uk",
      phone: "+44 20 7946 0958",
      phoneCountryCode: "GB",
    },
    category: "Payment issue",
  },
  {
    id: "TKT-4831",
    ticketNumber: "#4831",
    summary: "Please confirm when the backordered jacket sizes will be available.",
    status: "waiting",
    priority: "normal",
    platform: "Web",
    slaDueAt: "2026-11-11T17:00:00-08:00",
    commentCount: 2,
    attachmentCount: 0,
    createdAt: "2026-11-09T14:40:00-08:00",
    locale: "en-CA",
    timeZone: "America/Vancouver",
    requester: {
      name: "Maya Chen",
      email: "maya.chen@example.ca",
      phone: "+1 604 555 0142",
      phoneCountryCode: "CA",
    },
    assignee: "Priya Shah",
    category: "Inventory availability",
  },
  {
    id: "TKT-4838",
    ticketNumber: "#4838",
    summary: "Return label received; customer confirmed the exchange is complete.",
    status: "resolved",
    priority: "low",
    platform: "iOS",
    slaDueAt: "2026-11-08T18:00:00+01:00",
    commentCount: 5,
    attachmentCount: 2,
    createdAt: "2026-11-07T16:05:00+01:00",
    locale: "de-DE",
    timeZone: "Europe/Berlin",
    requester: {
      name: "Lena Fischer",
      email: "lena.fischer@example.de",
      phone: "+49 30 901820",
      phoneCountryCode: "DE",
    },
    assignee: "Jonas Weber",
    category: "Returns & exchanges",
  },
  {
    id: "TKT-4844",
    ticketNumber: "#4844",
    summary: "Webhook endpoint returned HTTP 502 during nightly order sync.",
    status: "open",
    priority: "high",
    platform: "API",
    slaDueAt: "2026-11-11T14:00:00-06:00",
    commentCount: 9,
    attachmentCount: 4,
    createdAt: "2026-11-11T08:20:00-06:00",
    locale: "en-US",
    timeZone: "America/Chicago",
    requester: {
      name: "David Chen",
      email: "david.chen@harborline.example",
      phone: "+1 312 555 0198",
      phoneCountryCode: "US",
    },
    assignee: "Omar Hassan",
    category: "Technical issue",
  },
  {
    id: "TKT-4851",
    ticketNumber: "#4851",
    summary: "Requesting updated VAT invoice PDF for October wholesale order.",
    status: "in-progress",
    priority: "normal",
    platform: "Web",
    slaDueAt: "2026-11-13T17:00:00+01:00",
    commentCount: 3,
    attachmentCount: 2,
    createdAt: "2026-11-12T11:10:00+01:00",
    locale: "fr-FR",
    timeZone: "Europe/Paris",
    requester: {
      name: "Chloe Dupont",
      email: "chloe.dupont@example.fr",
      phone: "+33 1 42 68 55 00",
      phoneCountryCode: "FR",
    },
    assignee: "Priya Shah",
    category: "Billing",
  },
];

export const sampleSupportTicketCardLabels: SupportTicketCardLabels = {
  supportRequest: "Support request",
  priorityTemplate: "{priority} priority",
  ticketAriaTemplate: "Ticket {ticketNumber}: {summary}",
  fallbackRequester: "Customer",
  callAriaTemplate: "Call {value}",
  countryFlagAriaTemplate: "{countryCode} flag",
  emailAriaTemplate: "Email {value}",
  assignedToTemplate: "Assigned to {assignee}",
  unassigned: "Unassigned",
};

export const supportTicketCardProps: SupportTicketCardProps = {
  data: sampleTickets[0],
  icon: createElement(SupportAgentOutlined),
  labels: sampleSupportTicketCardLabels,
  testId: `support-ticket-card-${sampleTickets[0].id}`,
  onClick: (ticket) => {
    logToShowcaseConsole(`[SupportTicketCard] click: ${ticket.ticketNumber}`);
    toast.info(`Ticket ${ticket.ticketNumber}: ${ticket.summary}`);
  },
};

const selectedStorefrontTemplate = sampleStorefrontTemplates[0];
export const storefrontTemplateCardProps: StorefrontTemplateCardProps = {
  data: {
    ...selectedStorefrontTemplate,
    icon: createElement(StorefrontOutlinedIcon),
    actions: [
      {
        key: "open",
        label: `Open ${selectedStorefrontTemplate.website}`,
        href: selectedStorefrontTemplate.websiteUrl,
      },
    ],
  },
  testId: `storefront-template-card-${selectedStorefrontTemplate.id}`,
};

export const sampleStorefrontAddress: StorefrontAddressBookCardData = {
  addressId: 1,
  addressType: "Home",
  isPrimary: false,
  streetAddress: "400 Congress Avenue, Suite 1800",
  city: "Austin",
  state: "TX",
  postalCode: "78701",
  country: "United States",
  countryCode: "US",
  nameOnAddress: "Alex Vance",
  emailOnAddress: "alex.vance@example.com",
  phoneOnAddress: "+1 (512) 555-0194",
};

export const sampleStorefrontAddresses: readonly StorefrontAddressBookCardData[] = [
  { ...sampleStorefrontAddress, isPrimary: true },
  {
    addressId: 2,
    addressType: "Office",
    streetAddress: "1055 Dunsmuir Street, Floor 12",
    city: "Vancouver",
    state: "BC",
    postalCode: "V7X 1K8",
    country: "Canada",
    countryCode: "CA",
    nameOnAddress: "Alex Vance",
    emailOnAddress: "alex.vance@northstar.example",
    phoneOnAddress: "+1 604 555 0142",
  },
  {
    addressId: 3,
    addressType: "Billing",
    streetAddress: "25 King Street",
    streetAddress2: "St. James's",
    city: "London",
    postalCode: "SW1Y 6QY",
    country: "United Kingdom",
    countryCode: "GB",
    nameOnAddress: "Northstar Retail Finance",
    emailOnAddress: "billing@northstar.example",
    phoneOnAddress: "+44 20 7946 0958",
  },
];

