import type { EventDetailsCardData } from "@simplishelf/opscards";

export const sampleEvent: EventDetailsCardData = {
  id: "evt-procure-review",
  title: "Q4 High-Velocity Assortment Review",
  startAt: "2026-10-18T14:00:00-04:00",
  endAt: "2026-10-18T15:30:00-04:00",
  timeZone: "America/Toronto",
  locale: "en-CA",
  location: "Executive Boardroom 4A · SimpliShelf HQ",
  organizer: { name: "Elena Rostova", role: "Global Procurement", phone: "+1 416 555 0184", phoneCountryCode: "CA" },
  attendees: [{ name: "Elena Rostova" }, { name: "Marcus Lee" }, { name: "Sofia Bennett" }],
  attendeeCount: 8,
  priority: "High",
  status: "CONFIRMED",
  description: "Final review of thermal outerwear safety stock, freight allocations, and MOQ commits.",
};

export const sampleTokens = [
  { label: "Client Code", value: "NS-2048" },
  { label: "Warehouse ID", value: "WH-CHI-04" },
  { label: "Rate Agreement", value: "TIER-1-ENTERPRISE" },
  { label: "Currency", value: "USD ($)" },
];

export const sampleStorefrontBranding = {
  clientName: "Northstar Outfitters",
  logoUrl: "https://via.placeholder.com/180x48?text=Northstar",
  homePageHtml: "<h1>Welcome to Northstar Outfitters</h1>",
  storefrontFeatures: ["VIEW_ORDERS", "ADDRESS_BOOK", "PAYMENT_BOOK", "HOME_PAGE"],
};

