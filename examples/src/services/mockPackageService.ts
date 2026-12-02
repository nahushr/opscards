import serverPackagesData from "../data/serverPackages500.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

/** UI PackageGrid column -> database schema column mapping */
export const PACKAGE_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  packageDetails: { dbColumn: "packages.package_name", recordPaths: ["packageName", "packageType"] },
  packageName: { dbColumn: "packages.package_name", recordPaths: ["packageName"] },
  packageType: { dbColumn: "packages.package_type", recordPaths: ["packageType"] },
  packageMetrics: { dbColumn: "packages.max_weight_kg", recordPaths: ["maxWeight", "pricePerUnit", "capacity"], type: "number" },
  maxWeight: { dbColumn: "packages.max_weight_kg", recordPaths: ["maxWeight"], type: "number" },
  pricePerUnit: { dbColumn: "packages.price_per_unit", recordPaths: ["pricePerUnit"], type: "number" },
  capacity: { dbColumn: "packages.capacity_units", recordPaths: ["capacity"], type: "number" },
  pickupLocations: { dbColumn: "pickup_locations.location_name", recordPaths: ["pickupLocations.name"] },
  createdByUserInfo: { dbColumn: "users.email", recordPaths: ["createdByUserInfo.email", "createdByUserInfo.firstName"] },
  createdAt: { dbColumn: "packages.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockPackageService = createMockEntityGridService({
  entityName: "packages",
  gridType: "packages",
  initialRows: serverPackagesData as any[],
  columnDbMap: PACKAGE_COLUMN_TO_DB_MAP,
});
