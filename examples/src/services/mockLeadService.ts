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

const hydratedLeads = (serverLeadsData as Record<string, any>[]).map((lead, index) => {
  const loc = CITIES[index % CITIES.length];
  const companySlug = String(lead.company ?? "company").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const website = lead.website ?? `https://www.${companySlug}.example`;
  const fax = lead.fax ?? `+1 (800) 555-${String(1000 + ((index * 73) % 8999))}`;
  const addressCount = 2 + (index % 3);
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

  return {
    ...lead,
    website,
    fax,
    countryCode: loc.countryCode,
    companyDetails: {
      ...(lead.companyDetails ?? {}),
      company: lead.company,
      title: lead.title,
      companySize: lead.companySize,
      annualRevenue: lead.annualRevenue,
      website,
      fax,
    },
    contact: {
      ...(lead.contact ?? {}),
      countryCode: loc.countryCode,
      phone: lead.contact?.phone ?? loc.phone,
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
