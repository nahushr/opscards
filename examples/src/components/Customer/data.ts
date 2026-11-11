import type {
  ClientCardData,
  StorefrontAddressBookCardData,
  SupportTicketCardData,
} from "@simplishelf/opscards";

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
  metrics: [
    { label: "Annual GMV", value: "$12.4M" },
    { label: "Monthly Orders", value: "32.4K" },
    { label: "Fulfillment SLA", value: "99.8%" },
  ],
};

export const sampleTicket: SupportTicketCardData = {
  id: "TKT-4819",
  ticketNumber: "#4819",
  summary: "Urgent: Expedited freight reroute requested for Purchase Order #PO-8819.",
  status: "In Progress",
  priority: "High",
  createdAt: "2026-10-14T08:30:00-04:00",
  locale: "en-US",
  timeZone: "America/New_York",
  requester: { name: "Sofia Bennett", phone: "+1 512 555 0194", phoneCountryCode: "US" },
  assignee: "Marcus Vance",
  category: "Carrier Exception",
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

