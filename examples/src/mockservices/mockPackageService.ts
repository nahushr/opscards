import type { SuperDataGridFilterModel } from "@simplishelf/opscards";
import rawPackages from "../data/serverPackages500.json";
import rawPackageLocations from "../data/serverPackagePickupLocationMappings.json";
import rawPickupLocations from "../data/serverPickupLocations500.json";
import rawAddresses from "../data/serverAddresses500.json";
import { fetchPickupLocations } from "./mockPickupLocationService";
import {
  createMockEntityGridService,
  evaluateFilterModelWithDbMap,
  type DbColumnMappingTable,
} from "./mockGridQueryHelper";

type PackageRow = Record<string, any>;
type PackageLocationRow = Record<string, any>;
type PickupLocationRow = Record<string, any>;
type AddressRow = Record<string, any>;

const packagesTable = rawPackages as PackageRow[];
const packageLocationsTable = rawPackageLocations as PackageLocationRow[];
const pickupLocationsTable = rawPickupLocations as PickupLocationRow[];
const addressesTable = rawAddresses as AddressRow[];

const addressesById = new Map(addressesTable.map((address) => [Number(address.addressId), address]));
const locationsById = new Map(
  pickupLocationsTable
    .filter((location) => !Boolean(location.isDeleted))
    .map((location) => [Number(location.pickupLocationId), location]),
);
const inventoryCountsByLocationId = new Map(
  fetchPickupLocations({ start: 0, end: pickupLocationsTable.length }).map((location) => [
    Number(location.pickupLocationId),
    {
      productCount: Number(location.productCount ?? 0),
      packageCount: Number(location.packageCount ?? 0),
    },
  ]),
);
const locationsByPackageId = new Map<number, PackageLocationRow[]>();
for (const row of packageLocationsTable) {
  const packageId = Number(row.packageId);
  const rows = locationsByPackageId.get(packageId);
  if (rows) rows.push(row);
  else locationsByPackageId.set(packageId, [row]);
}

const imageColumns = [
  "attachment1Url",
  "attachment2Url",
  "attachment3Url",
  "attachment4Url",
  "attachment5Url",
] as const;

function packageRowFromTables(row: PackageRow): PackageRow {
  const pickupLocations = (locationsByPackageId.get(Number(row.packageId)) ?? []).flatMap((mapping) => {
    const location = locationsById.get(Number(mapping.pickupLocationId));
    if (!location) return [];
    const address = location
      ? addressesById.get(Number(location.pickupLocationAddressId))
      : undefined;
    const name = String(location?.addressNickName ?? `Pickup location ${mapping.pickupLocationId}`);
    return [{
      id: Number(mapping.pickupLocationId),
      pickupLocationId: Number(mapping.pickupLocationId),
      name,
      locationName: name,
      productCount: inventoryCountsByLocationId.get(Number(mapping.pickupLocationId))?.productCount ?? 0,
      packageCount: inventoryCountsByLocationId.get(Number(mapping.pickupLocationId))?.packageCount ?? 0,
      packageQuantity: Number(mapping.availableQuantity ?? 0),
      lastRestockDate: mapping.lastRestockDate ?? null,
      address: address
        ? {
            streetAddress: address.streetAddress,
            streetAddress2: address.streetAddress2,
            city: address.city,
            state: address.state,
            postalCode: address.postalCode,
            country: address.country,
          }
        : undefined,
    }];
  });
  const images = imageColumns
    .map((column) => row[column])
    .filter((image): image is string => typeof image === "string" && image.length > 0);
  const galleryImages = images.map((src, index) => ({
    src,
    alt: `${String(row.packageName)} image ${index + 1}`,
  }));
  const creator = String(row.createdUser ?? "");
  const creatorName = creator.split("@")[0].split(/[._-]/).map((part) =>
    part ? `${part[0].toUpperCase()}${part.slice(1)}` : "",
  ).join(" ");

  const createdByUserInfo = {
    firstName: creatorName.split(" ")[0] ?? "",
    lastName: creatorName.split(" ").slice(1).join(" "),
    fullName: creatorName,
    email: creator,
    loginName: creator,
  };
  const primaryLocation = pickupLocations[0];
  const totalPackages = pickupLocations.reduce(
    (sum, location) => sum + Number(location.packageQuantity ?? 0),
    0,
  );
  const packageCardData = {
    id: String(row.packageId),
    name: String(row.packageName),
    code: String(row.packageType),
    quantity: Number(primaryLocation?.packageQuantity ?? 0),
    dimensions: {
      length: Number(row.length),
      width: Number(row.breadth),
      height: Number(row.height),
      unit: "cm",
    },
    weight: Number(row.maxWeight),
    weightUnit: "kg",
    capacity: Number(row.standardCapacity),
    capacityUnit: "units",
    price: Number(row.pricePerUnit),
    currency: String(row.currency),
    images: galleryImages,
    locationName: primaryLocation?.name,
    address: primaryLocation?.address,
    locations: pickupLocations.map((location) => ({
      id: location.pickupLocationId,
      name: location.name,
      productCount: location.productCount,
      packageCount: location.packageCount,
      packageQuantity: location.packageQuantity,
    })),
    totalPackages,
  };
  const gridPackageDetailsData = {
    title: String(row.packageName),
    type: String(row.packageType),
    price: Number(row.pricePerUnit),
    currency: String(row.currency),
    weight: Number(row.maxWeight),
    weightUnit: "kg",
    capacity: Number(row.standardCapacity),
    capacityUnit: "units",
    images: galleryImages,
    dimensions: {
      length: Number(row.length),
      width: Number(row.breadth),
      height: Number(row.height),
      unit: "cm",
    },
  };
  const viewPackageDetailsData = {
    name: String(row.packageName),
    type: String(row.packageType),
    length: Number(row.length),
    breadth: Number(row.breadth),
    height: Number(row.height),
    maxWeight: Number(row.maxWeight),
    capacity: Number(row.standardCapacity),
    packingWeightLimit: Number(row.packingWeightLimit),
    currency: String(row.currency),
    pricePerUnit: Number(row.pricePerUnit),
    notes: String(row.notes ?? ""),
    createdBy: createdByUserInfo,
    createdAt: String(row.createdAt ?? ""),
    modifiedBy: {
      ...createdByUserInfo,
      email: String(row.modifiedUser ?? creator),
      loginName: String(row.modifiedUser ?? creator),
    },
    modifiedAt: String(row.updatedAt ?? ""),
    images: galleryImages,
    locations: pickupLocations.map((location) => ({
      id: location.pickupLocationId,
      name: location.name,
      productCount: location.productCount,
      packageCount: location.packageCount,
      packageQuantity: location.packageQuantity,
    })),
  };
  const addEditFormValues = {
    packageName: String(row.packageName),
    packageType: String(row.packageType),
    length: Number(row.length),
    breadth: Number(row.breadth),
    height: Number(row.height),
    maxWeight: Number(row.maxWeight),
    standardCapacity: Number(row.standardCapacity),
    packingWeightLimit: Number(row.packingWeightLimit),
    currency: String(row.currency),
    pricePerUnit: Number(row.pricePerUnit),
    notes: String(row.notes ?? ""),
    attachment1: images[0],
    attachment2: images[1],
    attachment3: images[2],
    attachment4: images[3],
    attachment5: images[4],
    pickupLocationQuantities: Object.fromEntries(pickupLocations.map((location) => [
      location.pickupLocationId,
      { quantity: location.packageQuantity, lastRestockDate: location.lastRestockDate },
    ])),
  };
  const packageAccordionData = {
    id: Number(row.packageId),
    packageId: Number(row.packageId),
    packageName: String(row.packageName),
    packageType: String(row.packageType),
    images: galleryImages,
    packageInfo: {
      packageId: Number(row.packageId),
      packageName: String(row.packageName),
      packageType: String(row.packageType),
      length: Number(row.length),
      breadth: Number(row.breadth),
      height: Number(row.height),
      maxWeight: Number(row.maxWeight),
      pricePerUnit: Number(row.pricePerUnit),
      images: galleryImages,
    },
  };

  return {
    ...row,
    id: Number(row.packageId),
    capacity: Number(row.standardCapacity),
    capacityUnit: "units",
    weightUnit: "kg",
    dimensionUnit: "cm",
    images,
    pickupLocations,
    createdByUserInfo,
    galleryImages,
    packageCardData,
    gridPackageDetailsData,
    viewPackageDetailsData,
    addEditFormValues,
    packageAccordionData,
    actions: row.isDeleted ? ["activate"] : ["view", "edit", "share", "delete"],
  };
}

const packageRows = packagesTable.map(packageRowFromTables);
const packageGridRows = packageRows.map((row) => {
  const {
    packageCardData: _packageCardData,
    gridPackageDetailsData: _gridPackageDetailsData,
    viewPackageDetailsData: _viewPackageDetailsData,
    addEditFormValues: _addEditFormValues,
    packageAccordionData: _packageAccordionData,
    galleryImages: _galleryImages,
    ...gridRow
  } = row;
  return gridRow;
});

/** PackageGrid rows stocked at one pickup location. */
export function fetchPackageGridRowsByPickupLocation(
  pickupLocationId: number | string,
): PackageRow[] {
  const locationId = Number(pickupLocationId);
  if (!Number.isFinite(locationId)) return [];

  return packageGridRows.flatMap((row) => {
    // Static inventory dialogs hide the include-deleted control, so their data
    // source must apply the same active-only rule as server-backed package grids.
    if (Boolean(row.isDeleted)) return [];

    const locations = Array.isArray(row.pickupLocations)
      ? (row.pickupLocations as PackageRow[])
      : [];
    const matchingLocations = locations.filter(
      (location) => Number(location.pickupLocationId) === locationId,
    );
    return matchingLocations.length > 0
      ? [{ ...row, pickupLocations: matchingLocations }]
      : [];
  });
}

/** UI PackageGrid column -> SQL table and column mapping. */
export const PACKAGE_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  packageDetails: { dbColumn: "Package.packageName", recordPaths: ["packageName", "packageType"] },
  packageName: { dbColumn: "Package.packageName", recordPaths: ["packageName"] },
  packageType: { dbColumn: "Package.packageType", recordPaths: ["packageType"] },
  packageMetrics: {
    dbColumn: "Package.maxWeight",
    recordPaths: ["maxWeight", "pricePerUnit", "capacity"],
    type: "number",
  },
  maxWeight: { dbColumn: "Package.maxWeight", recordPaths: ["maxWeight"], type: "number" },
  pricePerUnit: { dbColumn: "Package.pricePerUnit", recordPaths: ["pricePerUnit"], type: "number" },
  capacity: { dbColumn: "Package.standardCapacity", recordPaths: ["capacity"], type: "number" },
  pickupLocations: {
    dbColumn: "PickupLocation.addressNickName",
    recordPaths: ["pickupLocations.name"],
  },
  "pickupLocations.pickupLocationId": {
    dbColumn: "PackagePickupLocationMapping.pickupLocationId",
    recordPaths: ["pickupLocations.pickupLocationId"],
    type: "number",
  },
  createdByUserInfo: { dbColumn: "Package.createdUser", recordPaths: ["createdByUserInfo.email"] },
  createdAt: { dbColumn: "Package.createdAt", recordPaths: ["createdAt"], type: "date" },
};

/** One package data endpoint. It joins the Package and PackagePickupLocationMapping tables. */
export function fetchPackages(query: {
  start?: number;
  end?: number;
  filterModel?: SuperDataGridFilterModel | null;
  pickupLocationId?: number | string;
} = {}): PackageRow[] {
  let rows = packageRows;
  if (query.pickupLocationId != null) {
    const locationId = Number(query.pickupLocationId);
    rows = rows.filter((row) =>
      row.pickupLocations.some((location: PackageRow) => location.pickupLocationId === locationId),
    );
  }
  if (query.filterModel) {
    rows = rows.filter((row) =>
      evaluateFilterModelWithDbMap(row, query.filterModel, PACKAGE_COLUMN_TO_DB_MAP),
    );
  }
  const start = Math.max(0, query.start ?? 0);
  const end = Math.min(rows.length, query.end ?? start + 10);
  return rows.slice(start, end);
}

export const mockPackageService = createMockEntityGridService({
  entityName: "packages",
  gridType: "packages",
  initialRows: packageGridRows,
  columnDbMap: PACKAGE_COLUMN_TO_DB_MAP,
});
