import type {
  ClientCardProps,
  ClientCardData,
  ClientCardLabels,
  ProspectFinderSearchPanelLabels,
  ProspectFinderSearchValues,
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

export const sampleClientCardLabels: ClientCardLabels = {
  openWorkspace: "Open workspace",
  cardAriaTemplate: "{name}{selectedSuffix}",
  selectedAriaSuffix: ", selected",
};

export const sampleProspectFinderFieldOptions = [
  { value: "title", label: "Title" },
  { value: "categoryName", label: "Category name" },
  { value: "address", label: "Address" },
  { value: "street", label: "Street" },
  { value: "city", label: "City" },
  { value: "state", label: "State" },
  { value: "phone", label: "Phone" },
  { value: "website", label: "Website" },
  { value: "emails", label: "Emails" },
];

export const sampleProspectFinderInitialValues: ProspectFinderSearchValues = {
  searchString: "",
  maxPlaces: 50,
  fields: ["title", "categoryName", "address", "city", "state", "phone", "website", "emails"],
};

export const sampleProspectFinderPlaceRange = { minimum: 1, maximum: 500 } as const;

export const sampleProspectFinderLabels: ProspectFinderSearchPanelLabels = {
  title: "Find prospects",
  submitAction: "Find prospects",
  submittingAction: "Starting…",
  searchString: "Search string",
  searchStringPlaceholder: "e.g., Dental clinics in Austin, TX",
  maxPlaces: "Max places to crawl",
  fieldsTitle: "Fields to return",
  emptySearchError: "Please enter a search query.",
  searchError: "Unable to execute search.",
};

export const prospectFinderSearchPanelProps = {
  initialValues: sampleProspectFinderInitialValues,
  labels: sampleProspectFinderLabels,
  fieldOptions: sampleProspectFinderFieldOptions,
  placeRange: sampleProspectFinderPlaceRange,
  testId: "prospect-finder-search-panel-example",
  onSearch: (criteria: ProspectFinderSearchValues) => {
    logToShowcaseConsole(`[ProspectFinderSearchPanel] search: ${JSON.stringify(criteria)}`);
    toast.info(`Searching "${criteria.searchString}" (max ${criteria.maxPlaces})`);
  },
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
  clientCode: "CLIENT · NS-2048",
  description: "Omnichannel lifestyle apparel brand with nationwide warehouse delivery networks.",
  industry: "Apparel & Retail Logistics",
  location: "Austin, TX · 14 Outlets",
  status: "Healthy",
  plan: "Enterprise Plus",
  accentColor: "#0284c7",
  logoUrl: "/clients/northstar.svg",
  metrics: [
    { label: "Annual GMV", value: "$12.4M" },
    { label: "Monthly Orders", value: "32.4K" },
    { label: "Fulfillment SLA", value: "99.8%" },
  ],
};

export const sampleClients: readonly ClientCardData[] = [
  sampleClient,
  {
    id: "alpine-outfitters",
    name: "Alpine Outfitters",
    clientCode: "CLIENT · AO-1182",
    description: "Regional outdoor retailer coordinating seasonal replenishment across mountain stores.",
    industry: "Outdoor Retail",
    location: "Denver, CO · 8 Stores",
    status: "Healthy",
    plan: "Growth",
    accentColor: "#4d805d",
    logoUrl: "/clients/alpine.svg",
    metrics: [
      { label: "Annual GMV", value: "$4.8M" },
      { label: "Monthly Orders", value: "11.2K" },
      { label: "Fulfillment SLA", value: "98.6%" },
    ],
  },
  {
    id: "harbor-home",
    name: "Harbor Home & Living",
    clientCode: "CLIENT · HH-3096",
    description: "Home goods group managing inventory and delivery across coastal markets.",
    industry: "Home & Lifestyle",
    location: "Portland, ME · 6 Stores",
    status: "Onboarding",
    plan: "Enterprise",
    accentColor: "#a4793f",
    logoUrl: "/clients/harbor.svg",
    metrics: [
      { label: "Annual GMV", value: "$7.1M" },
      { label: "Monthly Orders", value: "18.6K" },
      { label: "Fulfillment SLA", value: "97.9%" },
    ],
  },
];

export const clientCardProps: ClientCardProps = {
  data: sampleClients,
  selectedClientId: "northstar-retail",
  testId: "client-card-example",
  onClick: (client) => {
    logToShowcaseConsole(`[ClientCard] click: ${client.name} (${client.id})`);
    toast.info(`Selected client ${client.name}`);
  },
};

export const sampleTickets: readonly SupportTicketCardData[] = [
  {
    id: "TKT-4819",
    ticketNumber: "#4819",
    summary: "Urgent: Expedited freight reroute requested for Purchase Order #PO-8819.",
    status: "In Progress",
    priority: "High",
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
    category: "Carrier Exception",
  },
  {
    id: "TKT-4826",
    ticketNumber: "#4826",
    summary: "Payment authorization failed for the replacement shipment.",
    status: "open",
    priority: "urgent",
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

