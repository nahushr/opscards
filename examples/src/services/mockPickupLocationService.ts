import { GridLogicOperator } from "@mui/x-data-grid";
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
  initialRows: serverPickupLocationsData as any[],
  columnDbMap: PICKUP_LOCATION_COLUMN_TO_DB_MAP,
  initialViews: [
    {
      id: "active-hubs",
      name: "Active Hubs",
      filterModel: {
        items: [{ id: "active-status", field: "status", operator: "equals", value: "Open" }],
        logicOperator: GridLogicOperator.And,
      },
    },
    {
      id: "us-fulfillment",
      name: "US Fulfillment",
      filterModel: {
        items: [{ id: "us-country", field: "country", operator: "contains", value: "United States" }],
        logicOperator: GridLogicOperator.And,
      },
    },
    {
      id: "high-inventory",
      name: "High Inventory",
      filterModel: {
        items: [{ id: "high-inv", field: "productCount", operator: "greaterThan", value: 300 }],
        logicOperator: GridLogicOperator.And,
      },
    },
  ],
});

/** Embedded form pickup-location query helper backed by the 500-location mock dataset. */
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
  return { rows: result.rows, rowCount: result.rowCount };
}
