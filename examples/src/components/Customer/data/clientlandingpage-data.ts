import type { ClientCardData } from "@simplishelf/opscards";
import { sampleClients } from "./legacy-data";

const PREFIXES = [
  "Northstar",
  "Summit",
  "Harborline",
  "Crestview",
  "Evergreen",
  "Bluepeak",
  "Silverstone",
  "Redwood",
  "Meridian",
  "Ironwood",
];

const SUFFIXES = [
  "Retail Group",
  "Logistics",
  "Commerce",
  "Outdoors",
  "Supply Co.",
  "Direct",
  "Brands",
  "Distribution",
  "Fulfillment",
  "Holdings",
];

const INDUSTRIES = [
  "Apparel & Retail Logistics",
  "Outdoor Gear & Equipment",
  "Consumer Electronics",
  "Home & Living",
  "Athletic Footwear",
  "Health & Wellness",
  "Specialty Food & Beverage",
  "Industrial Hardware",
];

const CITIES = [
  "Austin, TX",
  "Chicago, IL",
  "Seattle, WA",
  "Denver, CO",
  "Toronto, ON",
  "Atlanta, GA",
  "Boston, MA",
  "Dallas, TX",
  "Portland, OR",
  "San Diego, CA",
];

const STATUSES = ["Healthy", "Active", "Onboarding", "Watch"] as const;
const PLANS = ["Enterprise Plus", "Enterprise", "Growth", "Scale"] as const;
const ACCENT_COLORS = ["#087d70", "#17563d", "#267355", "#2b6cb0", "#6d28d9", "#b7791f"];

export const sampleLandingClients: ClientCardData[] = Array.from({ length: 100 }, (_, index) => {
  const seed = sampleClients[index % sampleClients.length];
  const prefix = PREFIXES[Math.floor(index / 10) % PREFIXES.length];
  const suffix = SUFFIXES[index % SUFFIXES.length];
  const name = index < sampleClients.length ? seed.name : `${prefix} ${suffix}`;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const codeNum = 2000 + index;
  const employees = 25 + ((index * 17) % 480);
  const annualRevenue = `$${(350 + ((index * 95) % 4800)).toLocaleString()},000`;
  const city = CITIES[index % CITIES.length];
  const outlets = 2 + (index % 24);
  const monthlyOrders = `${(1.1 + ((index * 7) % 42) / 10).toFixed(1)}K`;
  const sla = `${(95.2 + ((index * 11) % 47) / 10).toFixed(1)}%`;

  return {
    ...seed,
    id: `client-${index + 1}-${slug}`,
    name,
    clientCode: `CL-${codeNum}`,
    description: `${INDUSTRIES[index % INDUSTRIES.length]} client operating ${outlets} locations out of ${city}.`,
    employees,
    annualRevenue,
    website: `https://www.${slug}.example`,
    phone: `+1 (512) 555-${String(1000 + index).slice(-4)}`,
    phoneCountryCode: "US",
    email: `ops@${slug}.example`,
    industry: INDUSTRIES[index % INDUSTRIES.length],
    location: `${city} · ${outlets} Outlets`,
    status: STATUSES[index % STATUSES.length],
    plan: PLANS[index % PLANS.length],
    accentColor: ACCENT_COLORS[index % ACCENT_COLORS.length],
    metrics: [
      { label: "Monthly orders", value: monthlyOrders },
      { label: "Fulfillment SLA", value: sla },
      { label: "Locations", value: String(outlets) },
    ],
  };
});
