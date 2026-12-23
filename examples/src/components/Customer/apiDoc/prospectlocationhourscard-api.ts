import type { ComponentDoc } from "../../../types";

export const prospectLocationHoursCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "prospect-location-hours-card",
  name: "ProspectLocationHoursCard",
  description: "Standalone business location and opening-hours card with a readable weekly schedule, operating status, location facts, popularity, and service attributes.",
  tags: ["Customer", "Prospects", "Location", "Opening Hours"],
  props: [
    { name: "data", type: "ProspectLocationHoursData", required: true, description: "Location fields, coordinates, opening hours, scrape-time status, popularity signals, and business attributes." },
    { name: "labels", type: "Partial<ProspectLocationHoursLabels>", required: false, description: "Overrides title, address and location fact labels, schedule labels, status labels, popularity labels, and empty copy." },
    { name: "icons", type: "Partial<ProspectLocationHoursIcons>", required: false, description: "Optional icon overrides for the location, schedule, coordinates, and country fields." },
    { name: "layout", type: '"grid" | "modal" | "showcase"', required: false, description: "Selects compact grid sizing, modal sizing, or the larger showcase presentation. Defaults to `grid`." },
    { name: "testId", type: "string", required: false, description: "Adds a `data-testid` selector to the card." },
  ],
  dataSchema: {
    name: "ProspectLocationHoursData",
    description: "Google Maps location and operating details for a discovered business.",
    typescriptInterface: `export interface ProspectLocationHoursData {
  address?: unknown;
  neighborhood?: unknown;
  street?: unknown;
  city?: unknown;
  state?: unknown;
  postalCode?: unknown;
  country?: unknown;
  countryCode?: unknown;
  locatedIn?: unknown;
  floor?: unknown;
  plusCode?: unknown;
  location?: unknown;
  openingHours?: unknown;
  wasOpenAtScrapeTime?: unknown;
  popularTimesLiveText?: unknown;
  popularTimesLivePercent?: unknown;
  popularTimesHistogram?: unknown;
  gasPrices?: unknown;
  additionalInfo?: unknown;
}`,
    fields: [
      { name: "address / street / neighborhood", type: "unknown", required: false, description: "Business street address and neighborhood details." },
      { name: "city / state / postalCode / country / countryCode", type: "unknown", required: false, description: "Locality, region, postal, and country details." },
      { name: "locatedIn / floor / plusCode / location", type: "unknown", required: false, description: "Building and floor context, Google Plus Code, and coordinate data." },
      { name: "openingHours", type: "unknown", required: false, description: "Weekly opening hours. Array entries can provide a day and hours value." },
      { name: "wasOpenAtScrapeTime", type: "unknown", required: false, description: "Whether the business was open at the time of the Apify scrape." },
      { name: "popularTimesLiveText / popularTimesLivePercent / popularTimesHistogram", type: "unknown", required: false, description: "Current and historical popular-times data." },
      { name: "gasPrices", type: "unknown", required: false, description: "Fuel-price values when supplied by the source." },
      { name: "additionalInfo", type: "unknown", required: false, description: "Nested services, accessibility, offerings, amenities, payment, and parking attributes. Values remain visible as individually wrapped chips." },
    ],
  },
};
