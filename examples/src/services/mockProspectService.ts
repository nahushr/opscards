import serverProspectsData from "../data/serverProspects.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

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
  initialRows: serverProspectsData as any[],
  columnDbMap: PROSPECT_COLUMN_TO_DB_MAP,
});
