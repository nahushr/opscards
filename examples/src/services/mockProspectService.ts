import serverProspectsData from "../data/serverProspects.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

const PHONES = [
  "+1 (512) 555-0184",
  "+1 (312) 555-2100",
  "+1 (206) 555-0147",
  "+1 (416) 555-0192",
];

const hydratedProspects = (serverProspectsData as Record<string, any>[]).map((prospect, index) => {
  const slug = String(prospect.title ?? "business").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const website = prospect.website ?? `https://www.${slug}.example`;
  const email = prospect.email ?? `hello@${slug}.example`;
  const phone = prospect.phone ?? PHONES[index % PHONES.length];
  return {
    ...prospect,
    website,
    email,
    phone,
    socialLinks: prospect.socialLinks ?? {
      linkedin: `https://www.linkedin.com/company/${slug}`,
      x: `https://x.com/${slug}`,
      ...(index % 2 === 0 ? { instagram: `https://www.instagram.com/${slug}` } : {}),
      ...(index % 3 === 0 ? { facebook: `https://www.facebook.com/${slug}` } : {}),
    },
    createdByUser: prospect.createdByUser ?? {
      firstName: index % 2 === 0 ? "Sofia" : "Marcus",
      lastName: index % 2 === 0 ? "Bennett" : "Vance",
      email: index % 2 === 0 ? "sofia.bennett@simplishelf.com" : "marcus.vance@simplishelf.com",
      createdAt: prospect.createdAt,
    },
  };
});

/** UI ProspectFinderGrid column -> database schema column mapping */
export const PROSPECT_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  prospectId: { dbColumn: "prospects.prospect_id", recordPaths: ["prospectId"], type: "number" },
  title: { dbColumn: "prospects.title", recordPaths: ["title", "description"] },
  industry: { dbColumn: "prospects.industry", recordPaths: ["industry", "description"] },
  address: { dbColumn: "prospects.city", recordPaths: ["address.city", "address.state", "address.streetAddress"] },
  city: { dbColumn: "prospects.city", recordPaths: ["address.city"] },
  totalScore: { dbColumn: "prospects.total_score", recordPaths: ["totalScore"], type: "number" },
  contacted: { dbColumn: "prospects.contacted", recordPaths: ["contacted"] },
  socialProfiles: { dbColumn: "prospects.social_profiles", recordPaths: ["socialProfiles"] },
  status: { dbColumn: "prospects.status", recordPaths: ["status"] },
  createdAt: { dbColumn: "prospects.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockProspectService = createMockEntityGridService({
  entityName: "prospect-finder",
  gridType: "prospectFinds",
  initialRows: hydratedProspects,
  columnDbMap: PROSPECT_COLUMN_TO_DB_MAP,
});
