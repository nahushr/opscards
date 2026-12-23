import type { GridValidRowModel } from "@mui/x-data-grid";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";
import { mockContactedProspectService } from "./mockContactedProspectService";

/** UI filter fields map directly to data returned by the Apify Google Maps actor. */
export const PROSPECT_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  title: { dbColumn: "prospects.title", recordPaths: ["title"] },
  categoryName: { dbColumn: "prospects.category_name", recordPaths: ["categoryName"] },
  placeId: { dbColumn: "prospects.place_id", recordPaths: ["placeId"] },
  cid: { dbColumn: "prospects.cid", recordPaths: ["cid"] },
  url: { dbColumn: "prospects.url", recordPaths: ["url"] },
  description: { dbColumn: "prospects.description", recordPaths: ["description"] },
  address: { dbColumn: "prospects.address", recordPaths: ["address"] },
  street: { dbColumn: "prospects.street", recordPaths: ["street"] },
  city: { dbColumn: "prospects.city", recordPaths: ["city"] },
  state: { dbColumn: "prospects.state", recordPaths: ["state"] },
  postalCode: { dbColumn: "prospects.postal_code", recordPaths: ["postalCode"] },
  countryCode: { dbColumn: "prospects.country_code", recordPaths: ["countryCode"] },
  phone: { dbColumn: "prospects.phone", recordPaths: ["phone"] },
  website: { dbColumn: "prospects.website", recordPaths: ["website"] },
  emails: { dbColumn: "prospects.emails", recordPaths: ["emails"] },
  phones: { dbColumn: "prospects.phones", recordPaths: ["phones"] },
  instagram: { dbColumn: "prospects.instagram", recordPaths: ["instagram"] },
  facebook: { dbColumn: "prospects.facebook", recordPaths: ["facebook"] },
  linkedin: { dbColumn: "prospects.linkedin", recordPaths: ["linkedin"] },
  totalScore: { dbColumn: "prospects.total_score", recordPaths: ["totalScore"], type: "number" },
  reviewsCount: { dbColumn: "prospects.reviews_count", recordPaths: ["reviewsCount"], type: "number" },
  price: { dbColumn: "prospects.price", recordPaths: ["price"] },
};

export const mockProspectService = createMockEntityGridService<GridValidRowModel>({
  entityName: "prospect-finder",
  gridType: "prospectFinds",
  initialRows: mockContactedProspectService.getAllRowsSnapshot().map((row) => ({ ...row })),
  columnDbMap: PROSPECT_COLUMN_TO_DB_MAP,
});
