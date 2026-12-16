import type { ViewLeadData, ViewLeadDetailsProps } from "@simplishelf/opscards";

export const sampleLeadDetailsData: ViewLeadData = {
  leadId: 2401,
  firstName: "Marcus",
  lastName: "Vance",
  fullName: "Marcus Vance",
  title: "VP of Global Retail Operations",
  email: "marcus.vance@apexretail.example",
  phone: "+1 (415) 555-0198",
  stage: "Qualified",
  source: "Trade show",
  company: "Apex Retail US",
  companySize: "150-250 employees",
  annualRevenue: "$18,500,000",
  website: "https://apexretail.example",
  fax: "+1 (415) 555-0199",
  labels: [
    { label: "Enterprise Tier", color: "#087d70" },
    { label: "High Intent", color: "#6366f1" },
    { label: "Q4 Pipeline", color: "#f59e0b" },
  ],
  assignedAgent: {
    name: "Sofia Bennett",
    firstName: "Sofia",
    lastName: "Bennett",
    email: "sofia.bennett@simplishelf.com",
    phone: "+1 (512) 555-0140",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  address: {
    nickname: "Corporate Headquarters",
    streetAddress: "450 Mission Street, Floor 18",
    streetAddress2: "Executive Suite 1800",
    city: "San Francisco",
    state: "CA",
    postalCode: "94105",
    country: "United States",
  },
  notes:
    "Met during the Outdoor Retailer Winter Expo 2026. Marcus is evaluating warehouse management and automated packaging options across 3 fulfillment hubs (Austin, Denver, Seattle). Interested in full API integration with current ERP and multi-carrier rate optimization. Target rollout: Q1 2027.",
  createdBy: { name: "Sofia Bennett", email: "sofia.bennett@simplishelf.com" },
  createdAt: "2026-10-15T14:22:00.000Z",
  modifiedBy: { name: "Jordan Rivera", email: "jordan.rivera@simplishelf.com" },
  modifiedAt: "2026-11-20T16:45:00.000Z",
};

export const viewLeadDetailsProps: ViewLeadDetailsProps = {
  data: sampleLeadDetailsData,
  testId: "view-lead-details-example",
};
