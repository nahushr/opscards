import type { AddEditProductDataGridQuery, AddEditProductDataGridResult } from "@simplishelf/opscards";
import serverPickupLocationsData from "../data/serverPickupLocations500.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

/** UI PickupLocationGrid column -> database schema column mapping */
export const PICKUP_LOCATION_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  locationName: { dbColumn: "pickup_locations.location_name", recordPaths: ["locationName", "name", "address.city", "address.country"] },
  externalIds: { dbColumn: "pickup_locations.shippo_address_id", recordPaths: ["shippoAddressId", "shipRocketPickupLocationId"] },
  status: { dbColumn: "pickup_locations.status", recordPaths: ["status"] },
  country: { dbColumn: "addresses.country", recordPaths: ["country", "address.country"] },
  productCount: { dbColumn: "location_inventory.product_count", recordPaths: ["productCount", "inventory.products"], type: "number" },
  packageCount: { dbColumn: "location_inventory.package_count", recordPaths: ["packageCount", "inventory.packages"], type: "number" },
  createdAt: { dbColumn: "pickup_locations.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockPickupLocationService = createMockEntityGridService({
  entityName: "pickup-locations",
  gridType: "pickupLocations",
  initialRows: serverPickupLocationsData as any[],
  columnDbMap: PICKUP_LOCATION_COLUMN_TO_DB_MAP,
});

/** Embedded form pickup-location query helper backed by the 500-location mock dataset (0 / null stock by default). */
export async function queryPickupLocationsServerApi(
  _endpoint: string,
  params: AddEditProductDataGridQuery,
): Promise<AddEditProductDataGridResult> {
  const result = await mockPickupLocationService.fetchData({
    page: params.page,
    pageSize: params.pageSize,
    filterModel: params.filterModel,
    sortModel: params.sortModel,
  });
  const rowsWithDefaultStock = result.rows.map((location: Record<string, any>) => ({
    ...location,
    productStock: location.productStock ?? 0,
    lastRestockedAt: location.lastRestockedAt ?? null,
  }));
  return { rows: rowsWithDefaultStock, rowCount: result.rowCount };
}

/** Single range fetch endpoint for pickup locations with stock from serverPickupLocations500.json. */
export function fetchPickupLocations(query: { start?: number; end?: number } = {}) {
  const list = serverPickupLocationsData as Array<Record<string, any>>;
  const start = Math.max(0, query.start ?? 0);
  const end = Math.min(list.length, query.end ?? start + 10);
  return list.slice(start, end).map((location) => ({
    pickupLocationId: Number(location.pickupLocationId ?? location.id),
    locationName: String(location.locationName ?? location.name ?? ""),
    availableStock: Number(location.productCount ?? 0),
    packageQuantity: Number(location.packageCount ?? 1),
    lastRestockDate: typeof location.createdAt === "string" ? location.createdAt.slice(0, 10) : "",
  }));
}
