import type { EventDetailsCardData } from "@simplishelf/opscards";

export const sampleEvent: EventDetailsCardData = {
  labels: {
    calendarStatusFallback: "ON THE CALENDAR",
    priorityTemplate: "{priority} priority",
    organizerRoleFallback: "Organizer",
    attendeesAriaTemplate: "{count} attendees",
    attendeeCountTemplate: "{count} attending",
  },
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

export const sampleStorefrontBranding = {
  clientName: "Northstar Outfitters",
  homePageHtml: "<h1>Welcome to Northstar Outfitters</h1>",
  storefrontFeatures: ["VIEW_ORDERS", "ADDRESS_BOOK", "PAYMENT_BOOK", "HOME_PAGE"],
};

