import serverLeadsData from "../data/serverLeads.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

const LABEL_POOL = [
  { label: "Enterprise", color: "#7c3aed" },
  { label: "Hot Lead", color: "#dc2626" },
  { label: "Wholesale", color: "#0f766e" },
  { label: "VIP", color: "#d97706" },
  { label: "Renewal", color: "#2563eb" },
];

const CITIES = [
  { city: "Austin", state: "TX", postalCode: "78701", country: "United States", countryCode: "US", phone: "+1 (512) 555-0184" },
  { city: "Toronto", state: "ON", postalCode: "M5V 2T6", country: "Canada", countryCode: "CA", phone: "+1 (416) 555-0192" },
  { city: "London", state: "England", postalCode: "SW1A 1AA", country: "United Kingdom", countryCode: "GB", phone: "+44 20 7946 0958" },
  { city: "Chicago", state: "IL", postalCode: "60607", country: "United States", countryCode: "US", phone: "+1 (312) 555-2100" },
];

const COMPANY_INDUSTRIES = [
  "Retail & commerce",
  "Apparel & outdoor goods",
  "Wholesale distribution",
  "Home & lifestyle",
  "Logistics & fulfillment",
  "Consumer products",
] as const;

const COMPANY_PLANS = ["Enterprise", "Growth", "Professional", "Enterprise Plus"] as const;
const COMPANY_STATUSES = ["Healthy", "Growing", "Onboarding"] as const;
const COMPANY_ACCENTS = ["#2e6947", "#0f766e", "#426a87", "#6c5a8b"] as const;
const COMPANY_LOGOS: Record<string, string> = {
  "Northstar Retail Group": "/clients/northstar.svg",
  "Apex Logistics": "/clients/apex.svg",
  "Cascade Outfitters": "/clients/cascade.svg",
  "Harbor Home & Living": "/clients/harbor.svg",
  "Ridge Line Gear": "/clients/ridge-line.svg",
  "Highland Supply Co": "/clients/highland.svg",
};

const NORTHSTAR_PROFILE = {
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
} as const;

const hashCompanyName = (value: string): number =>
  [...value].reduce((hash, character) => (hash * 31 + character.charCodeAt(0)) >>> 0, 17);

const ASSIGNEE_CONTACTS: Record<string, { phone: string; phoneCountryCode: string }> = {
  "jordan.rivera@simplishelf.com": { phone: "+1 (512) 555-0141", phoneCountryCode: "US" },
  "avery.chen@simplishelf.com": { phone: "+1 (416) 555-0188", phoneCountryCode: "CA" },
  "elena.patel@simplishelf.com": { phone: "+1 (312) 555-0144", phoneCountryCode: "US" },
  "noah.kim@simplishelf.com": { phone: "+44 20 7946 0964", phoneCountryCode: "GB" },
  "marcus.vance@simplishelf.com": { phone: "+1 (512) 555-0175", phoneCountryCode: "US" },
  "sofia.bennett@simplishelf.com": { phone: "+1 (512) 555-0184", phoneCountryCode: "US" },
};

const LEAD_FIRST_NAMES = ["Maya", "Ethan", "Priya", "Jordan", "Avery", "Noah", "Olivia", "Liam", "Chloe", "Lucas", "Zoe", "Hannah", "Mason", "Aria", "Logan", "Nora", "Caleb", "Sofia"];
const LEAD_LAST_NAMES = ["Patel", "Brooks", "Shah", "Rivera", "Chen", "Walker", "Garcia", "Carter", "Hayes", "Kim", "Foster", "Bennett", "Wright", "Lopez", "Reed", "Ward", "Morgan", "Vance"];
const LEAD_TITLES = ["Director of Procurement", "VP of Retail Operations", "Supply Chain Manager", "Head of Merchandising", "Warehouse Manager", "E-Commerce Director", "Inventory Lead", "Regional Branch Manager"];
const LEAD_SOURCES = ["Trade show", "Website", "Referral", "Google Maps / Apify", "Outbound", "LinkedIn", "Partner"];
const LEAD_STAGES_POOL = ["New", "Contacted", "Discovery", "Qualified", "Proposal", "Negotiation", "Won"];
const LEAD_SENIORITIES = ["Executive", "Director", "Manager", "Lead", "Senior"];
const LEAD_DEPARTMENTS = ["Procurement", "Operations", "Supply Chain", "Merchandising", "Logistics", "Finance"];
const LEAD_ADDR_TYPES = ["Office", "Warehouse", "Home", "Fulfillment Center", "Regional Branch"];
const LEAD_COLORED_LABELS = [
  { label: "Decision maker", color: "#087d70" },
  { label: "Wholesale", color: "#2563eb" },
  { label: "High intent", color: "#7c3aed" },
  { label: "Priority", color: "#d97706" },
  { label: "Enterprise", color: "#0f766e" },
  { label: "Q1 Pipeline", color: "#dc2626" },
];

const buildMockLeadAddresses = (
  seed: number,
  fullName: string,
  email: string,
  phone: string,
  loc: (typeof CITIES)[number],
) => {
  const count = 4 + (seed % 2); // 4-5 addresses per lead
  return Array.from({ length: count }, (_, aIdx) => ({
    addressId: seed * 10 + aIdx + 1,
    addressType: LEAD_ADDR_TYPES[(seed + aIdx) % LEAD_ADDR_TYPES.length],
    nameOnAddress: fullName,
    emailOnAddress: email,
    phoneOnAddress: phone,
    streetAddress: `${200 + ((seed * 17 + aIdx * 43) % 800)} Commerce Pkwy`,
    streetAddress2: aIdx % 2 === 0 ? `Suite ${100 + aIdx * 20}` : `Dock ${aIdx + 1}`,
    city: loc.city,
    state: loc.state,
    postalCode: loc.postalCode,
    country: loc.country,
    countryCode: loc.countryCode,
    isPrimary: aIdx === 0,
  }));
};

const generatedTargetLeads = (index: number) => 100 + (index % 40); // 100-139 leads per company

const hydratedLeads = (serverLeadsData as Record<string, any>[]).map((lead, index) => {
  const loc = CITIES[index % CITIES.length];
  const companyName = String(lead.company ?? "Demo company");
  const companySlug = companyName.toLowerCase().replace(/[^a-z0-9]+/g, "") || "demo-company";
  const companyBrandName = companyName.replace(/ #\d+$/u, "");
  const companyHash = hashCompanyName(companyName);
  const knownCompanyProfile = companyName === "Northstar Retail Group" ? NORTHSTAR_PROFILE : undefined;
  const companyLoc = CITIES[companyHash % CITIES.length];
  const companyIndustry = COMPANY_INDUSTRIES[companyHash % COMPANY_INDUSTRIES.length];
  const companyPhone = String(lead.companyDetails?.phone ?? companyLoc.phone).replace(/\d{4}$/u, String(2000 + (companyHash % 7000)));
  const website = lead.website ?? `https://www.${companySlug}.example`;
  const fax = lead.fax ?? `+1 (800) 555-${String(1000 + (companyHash % 8999))}`;
  const addressCount = 2 + (index % 3);
  const assigneeEmail = String(lead.assignedTo?.email ?? "").toLowerCase();
  const assigneeContact = ASSIGNEE_CONTACTS[assigneeEmail] ?? {
    phone: loc.phone,
    phoneCountryCode: loc.countryCode,
  };
  const addresses = Array.isArray(lead.addresses) && lead.addresses.length > 0
    ? lead.addresses
    : Array.from({ length: addressCount }, (_, i) => {
        const addrLoc = CITIES[(index + i) % CITIES.length];
        return {
          addressId: Number(lead.leadId ?? index + 1) * 10 + i + 1,
          addressType: i === 0 ? "OFFICE" : i === 1 ? "BILLING" : "WAREHOUSE",
          isPrimary: i === 0,
          streetAddress: `${200 + ((index * 19 + i * 37) % 750)} ${i === 0 ? "Commerce Pkwy" : "Industrial Blvd"}`,
          streetAddress2: `Suite ${100 + ((index + i) % 40) * 10}`,
          city: addrLoc.city,
          state: addrLoc.state,
          postalCode: addrLoc.postalCode,
          country: addrLoc.country,
          countryCode: addrLoc.countryCode,
          nameOnAddress: String(lead.company ?? "Lead Contact"),
          emailOnAddress: String(lead.email ?? ""),
          phoneOnAddress: addrLoc.phone,
        };
      });

  const primaryName = [lead.contact?.firstName, lead.contact?.lastName].filter(Boolean).join(" ") || "Primary Lead";
  const primaryEmail = String(lead.contact?.email ?? lead.email ?? `lead@${companySlug}.example`);
  const primaryPhone = String(lead.contact?.phone ?? loc.phone);
  const primaryLeadAddresses = buildMockLeadAddresses(index * 200, primaryName, primaryEmail, primaryPhone, loc);

  const existingAdditional = Array.isArray(lead.additionalLeads)
    ? lead.additionalLeads.map((person: Record<string, unknown>, pIdx: number) => {
        const pName = String(person.fullName ?? (`${person.firstName ?? ""} ${person.lastName ?? ""}`.trim() || `Lead ${pIdx + 2}`));
        const pEmail = String(person.email ?? `lead.${pIdx + 2}@${companySlug}.example`);
        const pPhone = String(person.phone ?? loc.phone);
        const seed = index * 200 + pIdx + 1;
        return {
          ...person,
          countryCode: person.countryCode ?? person.phoneCountryCode ?? loc.countryCode,
          avatarUrl: person.avatarUrl ?? (pIdx % 3 !== 2 ? `https://i.pravatar.cc/200?img=${(seed % 65) + 1}` : undefined),
          source: person.source ?? LEAD_SOURCES[seed % LEAD_SOURCES.length],
          seniority: person.seniority ?? LEAD_SENIORITIES[seed % LEAD_SENIORITIES.length],
          department: person.department ?? LEAD_DEPARTMENTS[seed % LEAD_DEPARTMENTS.length],
          linkedin: person.linkedin ?? `https://linkedin.com/in/${pName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          labels: person.labels ?? [
            LEAD_COLORED_LABELS[seed % LEAD_COLORED_LABELS.length],
            LEAD_COLORED_LABELS[(seed + 2) % LEAD_COLORED_LABELS.length],
          ],
          assignedTo: person.assignedTo ?? {
            name: lead.assignedTo?.name ?? "Sofia Bennett",
            email: lead.assignedTo?.email ?? "sofia.bennett@simplishelf.com",
          },
          addresses: buildMockLeadAddresses(seed, pName, pEmail, pPhone, CITIES[(index + pIdx) % CITIES.length]),
        };
      })
    : [];

  const targetCount = generatedTargetLeads(index);
  const extraCount = Math.max(0, targetCount - 1 - existingAdditional.length);
  const extraLeads = Array.from({ length: extraCount }, (_, i) => {
    const seed = index * 200 + existingAdditional.length + i + 1;
    const fn = LEAD_FIRST_NAMES[seed % LEAD_FIRST_NAMES.length];
    const ln = LEAD_LAST_NAMES[(seed * 3 + i) % LEAD_LAST_NAMES.length];
    const fullName = `${fn} ${ln}`;
    const email = `${fn.toLowerCase()}.${ln.toLowerCase()}.${i + 1}@${companySlug}.example`;
    const phone = `+1 (512) ${String(200 + (seed % 700)).padStart(3, "0")}-${String(1000 + ((seed * 19) % 8999)).padStart(4, "0")}`;
    const leadLoc = CITIES[(index + i) % CITIES.length];
    return {
      leadId: `LEAD-${index + 1}-${i + 10}`,
      firstName: fn,
      lastName: ln,
      fullName,
      email,
      phone,
      countryCode: leadLoc.countryCode,
      avatarUrl: i % 3 === 0 ? `https://i.pravatar.cc/200?img=${(seed % 65) + 1}` : undefined,
      title: LEAD_TITLES[seed % LEAD_TITLES.length],
      source: LEAD_SOURCES[seed % LEAD_SOURCES.length],
      stage: LEAD_STAGES_POOL[seed % LEAD_STAGES_POOL.length],
      seniority: LEAD_SENIORITIES[seed % LEAD_SENIORITIES.length],
      department: LEAD_DEPARTMENTS[seed % LEAD_DEPARTMENTS.length],
      linkedin: `https://linkedin.com/in/${fn.toLowerCase()}-${ln.toLowerCase()}-${i + 1}`,
      labels: [
        LEAD_COLORED_LABELS[seed % LEAD_COLORED_LABELS.length],
        LEAD_COLORED_LABELS[(seed + 1) % LEAD_COLORED_LABELS.length],
        LEAD_COLORED_LABELS[(seed + 3) % LEAD_COLORED_LABELS.length],
      ],
      assignedTo: {
        name: i % 2 === 0 ? "Sofia Bennett" : "Jordan Rivera",
        email: i % 2 === 0 ? "sofia.bennett@simplishelf.com" : "jordan.rivera@simplishelf.com",
      },
      addresses: buildMockLeadAddresses(seed, fullName, email, phone, leadLoc),
    };
  });

  return {
    ...lead,
    website,
    fax,
    countryCode: loc.countryCode,
    companyDetails: {
      ...(lead.companyDetails ?? {}),
      company: lead.company,
      title: lead.title,
      companySize: lead.companyDetails?.companySize ?? knownCompanyProfile?.employees ?? lead.companySize,
      annualRevenue: lead.companyDetails?.annualRevenue ?? knownCompanyProfile?.annualRevenue ?? lead.annualRevenue,
      clientCode: lead.companyDetails?.clientCode ?? knownCompanyProfile?.clientCode ?? `DEMO · ${companySlug.slice(0, 8).toUpperCase()}-${String((companyHash % 900) + 100)}`,
      description: lead.companyDetails?.description ?? knownCompanyProfile?.description ?? `Demo company profile for ${companyIndustry.toLowerCase()} operations.`,
      website: lead.companyDetails?.website ?? knownCompanyProfile?.website ?? website,
      fax: lead.companyDetails?.fax ?? knownCompanyProfile?.fax ?? fax,
      faxCountryCode: lead.companyDetails?.faxCountryCode ?? knownCompanyProfile?.faxCountryCode ?? "US",
      phone: lead.companyDetails?.phone ?? knownCompanyProfile?.phone ?? companyPhone,
      phoneCountryCode: lead.companyDetails?.phoneCountryCode ?? knownCompanyProfile?.phoneCountryCode ?? companyLoc.countryCode,
      email: lead.companyDetails?.email ?? knownCompanyProfile?.email ?? `contact@${companySlug}.example`,
      industry: lead.companyDetails?.industry ?? knownCompanyProfile?.industry ?? companyIndustry,
      location: lead.companyDetails?.location ?? knownCompanyProfile?.location ?? `${companyLoc.city}, ${companyLoc.state}, ${companyLoc.country}`,
      status: lead.companyDetails?.status ?? knownCompanyProfile?.status ?? COMPANY_STATUSES[companyHash % COMPANY_STATUSES.length],
      plan: lead.companyDetails?.plan ?? knownCompanyProfile?.plan ?? COMPANY_PLANS[companyHash % COMPANY_PLANS.length],
      accentColor: lead.companyDetails?.accentColor ?? knownCompanyProfile?.accentColor ?? COMPANY_ACCENTS[companyHash % COMPANY_ACCENTS.length],
      logoUrl: lead.companyDetails?.logoUrl ?? knownCompanyProfile?.logoUrl ?? COMPANY_LOGOS[companyBrandName],
      logoAlt: lead.companyDetails?.logoAlt ?? knownCompanyProfile?.logoAlt ?? (COMPANY_LOGOS[companyBrandName] ? `${companyBrandName} logo` : undefined),
      socialLinks: lead.companyDetails?.socialLinks ?? knownCompanyProfile?.socialLinks ?? {
        linkedin: `https://www.linkedin.com/company/${companySlug}-demo`,
        instagram: `https://www.instagram.com/${companySlug}.demo/`,
        facebook: `https://www.facebook.com/${companySlug}.demo/`,
        x: `https://x.com/${companySlug}_demo`,
        youtube: `https://www.youtube.com/@${companySlug}-demo`,
      },
      metrics: lead.companyDetails?.metrics ?? knownCompanyProfile?.metrics ?? [
        { label: "Monthly orders", value: `${(2 + (companyHash % 90) / 10).toFixed(1)}K` },
        { label: "Fulfillment SLA", value: `${97 + (companyHash % 30) / 10}%` },
        { label: "Retail locations", value: 4 + (companyHash % 240) },
      ],
    },
    contact: {
      ...(lead.contact ?? {}),
      countryCode: loc.countryCode,
      phone: primaryPhone,
      addresses: primaryLeadAddresses,
    },
    leadAddresses: primaryLeadAddresses,
    additionalLeads: [...existingAdditional, ...extraLeads],
    assignedTo: {
      ...(lead.assignedTo ?? {}),
      phone: lead.assignedTo?.phone ?? assigneeContact.phone,
      phoneCountryCode: lead.assignedTo?.phoneCountryCode ?? assigneeContact.phoneCountryCode,
    },
    labels: lead.labels ?? [LABEL_POOL[index % LABEL_POOL.length], LABEL_POOL[(index + 2) % LABEL_POOL.length]],
    addresses,
    createdByUser: lead.createdByUser ?? {
      firstName: index % 2 === 0 ? "Sofia" : "Marcus",
      lastName: index % 2 === 0 ? "Bennett" : "Vance",
      email: index % 2 === 0 ? "sofia.bennett@simplishelf.com" : "marcus.vance@simplishelf.com",
      createdAt: lead.createdAt,
    },
  };
});

/** UI LeadsGrid column -> database schema column mapping */
export const LEAD_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  leadId: { dbColumn: "leads.lead_id", recordPaths: ["leadId"], type: "number" },
  company: { dbColumn: "leads.company", recordPaths: ["company", "companyDetails.company"] },
  title: { dbColumn: "leads.title", recordPaths: ["title", "companyDetails.title"] },
  companySize: { dbColumn: "leads.company_size", recordPaths: ["companySize", "companyDetails.companySize"], type: "number" },
  annualRevenue: { dbColumn: "leads.annual_revenue", recordPaths: ["annualRevenue", "companyDetails.annualRevenue"], type: "number" },
  companyDetails: { dbColumn: "leads.company", recordPaths: ["companyDetails.company", "companyDetails.title", "company"] },
  email: { dbColumn: "leads.email", recordPaths: ["email", "contact.email"] },
  contact: { dbColumn: "leads.contact_email", recordPaths: ["contact.email", "contact.firstName", "contact.lastName", "email"] },
  source: { dbColumn: "leads.source", recordPaths: ["source"] },
  stage: { dbColumn: "leads.stage", recordPaths: ["stage"] },
  assignedTo: { dbColumn: "users.email", recordPaths: ["assignedTo.email", "assignedTo.firstName", "assignedTo.lastName"] },
  createdAt: { dbColumn: "leads.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockLeadService = createMockEntityGridService({
  entityName: "leads",
  gridType: "leads",
  initialRows: hydratedLeads,
  columnDbMap: LEAD_COLUMN_TO_DB_MAP,
});
