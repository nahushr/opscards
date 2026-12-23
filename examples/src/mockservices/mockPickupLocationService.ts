import type { AddEditProductDataGridQuery, AddEditProductDataGridResult, SuperDataGridFilterModel } from "@simplishelf/opscards";
import rawPickupLocations from "../data/serverPickupLocations500.json";
import rawAddresses from "../data/serverAddresses500.json";
import rawPackageMappings from "../data/serverPackagePickupLocationMappings.json";
import rawPackages from "../data/serverPackages500.json";
import rawProductCategories from "../data/serverProductCategories.json";
import rawProducts from "../data/serverProducts.json";
import rawProductVariantImages from "../data/serverProductVariantImages.json";
import rawVariants from "../data/serverProductVariants.json";
import rawProductStock from "../data/serverProductVariantPickupLocationMappings.json";
import {
  createMockEntityGridService,
  evaluateFilterModelWithDbMap,
  type DbColumnMappingTable,
} from "./mockGridQueryHelper";

type TableRow = Record<string, any>;
type PickupLocationQuery = {
  start?: number;
  end?: number;
  filterModel?: SuperDataGridFilterModel | null;
  pickupLocationId?: number | string;
  includeDeleted?: boolean;
};

const pickupLocationsTable = rawPickupLocations as TableRow[];
const addressesTable = rawAddresses as TableRow[];
const packageMappingsTable = rawPackageMappings as TableRow[];
const packagesTable = rawPackages as TableRow[];
const productsTable = rawProducts as TableRow[];
const productCategoriesTable = rawProductCategories as TableRow[];
const productVariantImagesTable = rawProductVariantImages as TableRow[];
const variantsTable = rawVariants as TableRow[];
const productStockTable = rawProductStock as TableRow[];

const addressesById = new Map(addressesTable.map((row) => [Number(row.addressId), row]));
const packagesById = new Map(packagesTable.map((row) => [Number(row.packageId), row]));
const productsById = new Map(productsTable.map((row) => [Number(row.productId), row]));
const productCategoriesById = new Map(productCategoriesTable.map((row) => [Number(row.categoryId), row]));
const variantsById = new Map(variantsTable.map((row) => [Number(row.productVariantId), row]));
const productVariantImagesById = new Map<number, TableRow[]>();
for (const image of productVariantImagesTable) {
  const variantId = Number(image.productVariantId);
  const rows = productVariantImagesById.get(variantId);
  if (rows) rows.push(image);
  else productVariantImagesById.set(variantId, [image]);
}
const productStockByLocationId = new Map<number, TableRow[]>();
for (const mapping of productStockTable) {
  const locationId = Number(mapping.pickupLocationId);
  const rows = productStockByLocationId.get(locationId);
  if (rows) rows.push(mapping);
  else productStockByLocationId.set(locationId, [mapping]);
}
const packageStockByLocationId = new Map<number, TableRow[]>();
for (const mapping of packageMappingsTable) {
  const locationId = Number(mapping.pickupLocationId);
  const rows = packageStockByLocationId.get(locationId);
  if (rows) rows.push(mapping);
  else packageStockByLocationId.set(locationId, [mapping]);
}

const latestDate = (values: unknown[]): string | null =>
  values.map((value) => String(value ?? "")).filter(Boolean).sort().at(-1) ?? null;

const categoryFullPath = (categoryId: number): string => {
  const names: string[] = [];
  const visited = new Set<number>();
  let current = productCategoriesById.get(categoryId);
  while (current && !visited.has(Number(current.categoryId))) {
    const id = Number(current.categoryId);
    visited.add(id);
    names.unshift(String(current.name));
    current = current.parentId == null ? undefined : productCategoriesById.get(Number(current.parentId));
  }
  return names.join(" › ");
};

const variantCurrentPrice = (variant: TableRow): number => {
  const price = Number(variant.price ?? 0);
  const discount = Number(variant.discount ?? 0);
  return Boolean(variant.isDiscountPercent)
    ? Math.max(0, Number((price * (1 - Math.min(discount, 100) / 100)).toFixed(2)))
    : Math.max(0, Number((price - discount).toFixed(2)));
};

const countryCode = (country: unknown): string => {
  const value = String(country ?? "").trim().toLowerCase();
  if (value === "united states" || value === "united states of america" || value === "usa") return "US";
  if (value === "canada" || value === "ca") return "CA";
  if (value === "india" || value === "in") return "IN";
  return "";
};

const userInfoFromEmail = (email: unknown): TableRow => {
  const value = String(email ?? "");
  const fullName = value.split("@")[0].split(/[._-]/).map((part: string) =>
    part ? `${part[0].toUpperCase()}${part.slice(1)}` : "",
  ).join(" ");
  return {
    firstName: fullName.split(" ")[0] ?? "",
    lastName: fullName.split(" ").slice(1).join(" "),
    fullName,
    email: value,
    loginName: value,
  };
};

function locationRowFromTables(row: TableRow): TableRow {
  const address = addressesById.get(Number(row.pickupLocationAddressId));
  const productMappings = (productStockByLocationId.get(Number(row.pickupLocationId)) ?? []).filter((mapping) => {
    const variant = variantsById.get(Number(mapping.productVariantId));
    const product = variant && productsById.get(Number(variant.productId));
    return Boolean(product) && !Boolean(product?.isDeleted);
  });
  const packageMappings = (packageStockByLocationId.get(Number(row.pickupLocationId)) ?? []).filter((mapping) => {
    const pkg = packagesById.get(Number(mapping.packageId));
    return Boolean(pkg) && !Boolean(pkg?.isDeleted);
  });
  const productVariantIds = new Set<number>();
  const productIds = new Set<number>();
  let productQuantity = 0;
  let productValue = 0;
  for (const mapping of productMappings) {
    const variant = variantsById.get(Number(mapping.productVariantId));
    if (!variant) continue;
    productVariantIds.add(Number(mapping.productVariantId));
    productIds.add(Number(variant.productId));
    const quantity = Number(mapping.availableStock ?? 0);
    productQuantity += quantity;
    productValue += quantity * variantCurrentPrice(variant);
  }

  const packageIds = new Set<number>();
  let packageQuantity = 0;
  let packageValue = 0;
  for (const mapping of packageMappings) {
    const pkg = packagesById.get(Number(mapping.packageId));
    if (!pkg) continue;
    packageIds.add(Number(mapping.packageId));
    const quantity = Number(mapping.availableQuantity ?? 0);
    packageQuantity += quantity;
    packageValue += quantity * Number(pkg.pricePerUnit ?? 0);
  }

  const productRestockDate = latestDate(productMappings.map((mapping) => mapping.lastStockUpdate));
  const packageRestockDate = latestDate(packageMappings.map((mapping) => mapping.lastRestockDate));
  const inventoryThresholds = {
    reorderPoint: Math.round(productQuantity * 0.75),
    criticalStockLevel: Math.round(productQuantity * 0.4),
    maxStockLevel: Math.round(productQuantity * 1.5),
    packageReorderPoint: Math.round(packageQuantity * 0.75),
    packageCriticalStockLevel: Math.round(packageQuantity * 0.4),
    packageMaxStockLevel: Math.round(packageQuantity * 1.5),
  };
  const name = String(row.addressNickName ?? `Pickup location ${row.pickupLocationId}`);
  const contactName = String(address?.nameOnAddress ?? "Receiving desk");
  const [firstName = "", ...lastNameParts] = contactName.split(" ");
  const shipRocketId = row.shipRocketPickupLocationId == null
    ? ""
    : `SR-${String(row.shipRocketPickupLocationId)}`;
  const productCount = productIds.size;
  const packageCount = packageIds.size;
  const productRows = productMappings.flatMap((mapping) => {
    const variant = variantsById.get(Number(mapping.productVariantId));
    const product = variant && productsById.get(Number(variant.productId));
    if (!variant || !product) return [];
    const quantity = Number(mapping.availableStock ?? 0);
    return [{
      ...variant,
      images: Object.fromEntries(
        (productVariantImagesById.get(Number(mapping.productVariantId)) ?? [])
          .sort((left, right) => Number(left.sortOrder) - Number(right.sortOrder))
          .map((image) => [String(image.imageType), String(image.imageUrl)]),
      ),
      id: Number(mapping.productVariantId),
      productVariantId: Number(mapping.productVariantId),
      productId: Number(variant.productId),
      title: String(product.title ?? ""),
      brand: String(product.brand ?? ""),
      category: categoryFullPath(Number(product.categoryId)),
      variant: [variant.sizeLabel, variant.colorLabel].filter(Boolean).join(" · "),
      quantity,
      availableStock: quantity,
      lastRestockDate: mapping.lastStockUpdate ?? null,
      currentPrice: variantCurrentPrice(variant),
      status: quantity > 0 ? "In Stock" : "Out of Stock",
    }];
  });
  const packageRows: TableRow[] = packageMappings.flatMap((mapping) => {
    const pkg = packagesById.get(Number(mapping.packageId));
    if (!pkg) return [];
    const images = [1, 2, 3, 4, 5]
      .map((index) => pkg[`attachment${index}Url`])
      .filter((image) => typeof image === "string" && image.length > 0);
    return [{
      ...pkg,
      id: Number(pkg.packageId),
      packageId: Number(pkg.packageId),
      name: String(pkg.packageName),
      title: String(pkg.packageName),
      packageType: String(pkg.packageType),
      capacity: Number(pkg.standardCapacity),
      capacityUnit: "units",
      images,
      quantity: Number(mapping.availableQuantity ?? 0),
      availableQuantity: Number(mapping.availableQuantity ?? 0),
      lastRestockDate: mapping.lastRestockDate ?? null,
    }];
  });
  const productStock = new Map<number, { quantity: number; restockDates: unknown[] }>();
  for (const row of productRows) {
    const id = Number(row.productId);
    const current = productStock.get(id) ?? { quantity: 0, restockDates: [] };
    current.quantity += Number(row.quantity ?? 0);
    current.restockDates.push(row.lastRestockDate);
    productStock.set(id, current);
  }
  const packageStock = Object.fromEntries(packageRows.map((row) => [
    String(row.packageId),
    { quantity: Number(row.quantity), lastRestockDate: row.lastRestockDate },
  ]));
  const productStockById = Object.fromEntries([...productStock].map(([id, stock]) => [
    String(id), { quantity: stock.quantity, lastRestockDate: latestDate(stock.restockDates) },
  ]));

  const formattedAddress = address
    ? {
        addressId: Number(address.addressId),
        nickname: name,
        addressNickName: name,
        streetAddress: address.streetAddress,
        street1: address.streetAddress,
        streetAddress2: address.streetAddress2 ?? "",
        streetAddress3: address.streetAddress3 ?? "",
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country,
        countryCode: countryCode(address.country),
        addressType: address.addressType,
        nameOnAddress: address.nameOnAddress,
        emailOnAddress: address.emailOnAddress,
        phoneOnAddress: address.phoneOnAddress,
      }
    : undefined;

  const createdByUserInfo = userInfoFromEmail(row.createdBy);
  const modifiedByUserInfo = userInfoFromEmail(row.modifiedBy);
  const inventory = {
    // Chips show distinct entity records; stock quantities and thresholds power the summary card.
    ...inventoryThresholds,
    onHand: productQuantity,
    packageOnHand: packageQuantity,
    products: productCount,
    packages: packageCount,
    restockDate: productRestockDate,
    inventoryValue: Number(productValue.toFixed(2)),
    packageRestockDate,
    packageInventoryValue: Number(packageValue.toFixed(2)),
    uniqueProductsCount: productCount,
    uniquePackagesCount: packageCount,
    productVariantCount: productVariantIds.size,
  };
  const contact = {
    firstName,
    lastName: lastNameParts.join(" "),
    email: String(address?.emailOnAddress ?? ""),
    phone: String(address?.phoneOnAddress ?? ""),
    role: "Receiving Contact",
  };
  const fulfillmentCenterLocation = {
    pickupLocationId: Number(row.pickupLocationId),
    locationName: name,
    facilityType: address?.addressType ?? "WAREHOUSE",
    contactName,
    contactEmail: contact.email,
    contactPhone: contact.phone,
    role: contact.role,
    address: formattedAddress,
  };
  const viewPickupLocationData = {
    pickupLocationId: Number(row.pickupLocationId),
    locationName: name,
    facilityType: address?.addressType ?? "WAREHOUSE",
    status: row.isDeleted ? "Deleted" : "Active",
    country: String(address?.country ?? ""),
    currency: String(packagesById.get(Number(packageMappings[0]?.packageId))?.currency ?? "USD"),
    shipRocketPickupLocationId: shipRocketId,
    shippoAddressId: String(row.shippoAddressId ?? ""),
    address: formattedAddress,
    contactName,
    contactEmail: contact.email,
    contactPhone: contact.phone,
    inventory,
    notes: String(row.notes ?? ""),
    products: productRows,
    packages: packageRows.map((pkg) => ({
      name: pkg.packageName,
      type: pkg.packageType,
      dimensions: `${pkg.length} × ${pkg.breadth} × ${pkg.height} cm`,
      maxWeight: Number(pkg.maxWeight),
      capacity: Number(pkg.standardCapacity),
      capacityUnit: "units",
      quantity: Number(pkg.quantity),
      lastRestockDate: pkg.lastRestockDate,
      unitPrice: Number(pkg.pricePerUnit),
      currency: String(pkg.currency),
    })),
    createdBy: createdByUserInfo,
    createdAt: String(row.createdAt ?? ""),
    modifiedBy: modifiedByUserInfo,
    modifiedAt: String(row.updatedAt ?? ""),
  };
  const inventoryCardData = {
    id: String(row.pickupLocationId),
    name,
    address: [address?.streetAddress, address?.streetAddress2].filter(Boolean).join(", "),
    city: String(address?.city ?? ""),
    country: String(address?.country ?? ""),
    onHand: productQuantity,
    ...inventoryThresholds,
    restockDate: productRestockDate ?? undefined,
    inventoryValue: Number(productValue.toFixed(2)),
    currency: String(packagesById.get(Number(packageMappings[0]?.packageId))?.currency ?? "USD"),
    contactName,
    contactPhone: contact.phone,
    contactCountryCode: countryCode(address?.country),
    contactEmail: contact.email,
    packageOnHand: packageQuantity,
    packageInventoryValue: Number(packageValue.toFixed(2)),
    packageRestockDate: packageRestockDate ?? undefined,
    uniqueProductsCount: productCount,
    uniquePackagesCount: packageCount,
  };
  const addEditFormValues = {
    addressNickName: name,
    address: formattedAddress,
    notes: String(row.notes ?? ""),
    productStock: productStockById,
    packageStock,
  };
  const stockLocationData = {
    id: Number(row.pickupLocationId),
    name,
    quantity: productQuantity,
    productCount,
    packageCount,
    packageQuantity,
  };

  return {
    ...row,
    id: Number(row.pickupLocationId),
    locationName: name,
    name,
    address: formattedAddress,
    addresses: formattedAddress ? [formattedAddress] : [],
    externalIds: [
      ...(shipRocketId ? [{ label: `ShipRocket ID: ${shipRocketId}`, description: "Click to copy ShipRocket ID", id: shipRocketId, color: "warning" }] : []),
      ...(row.shippoAddressId ? [{ label: `Shippo ID: ${row.shippoAddressId}`, description: "Click to copy Shippo ID", id: String(row.shippoAddressId), color: "info" }] : []),
    ],
    shipRocketPickupLocationId: shipRocketId,
    shippoAddressId: String(row.shippoAddressId ?? ""),
    productCount,
    packageCount,
    availableStock: productQuantity,
    packageQuantity,
    inventory,
    contact,
    status: row.isDeleted ? "Deleted" : "Active",
    country: String(address?.country ?? ""),
    facilityType: address?.addressType ?? "WAREHOUSE",
    currency: String(packagesById.get(Number(packageMappings[0]?.packageId))?.currency ?? "USD"),
    createdByUserInfo,
    modifiedByUserInfo,
    products: productRows,
    packages: packageRows,
    inventoryCardData,
    fulfillmentCenterLocation,
    viewPickupLocationData,
    addEditFormValues,
    stockLocationData,
    actions: row.isDeleted ? ["activate"] : ["view", "edit", "share", "delete"],
    productStock: productQuantity,
    lastRestockedAt: productRestockDate,
  };
}

const pickupLocationRows = pickupLocationsTable.map(locationRowFromTables);
const pickupLocationGridRows = pickupLocationRows.map((row) => {
  const {
    products: _products,
    packages: _packages,
    inventoryCardData: _inventoryCardData,
    fulfillmentCenterLocation: _fulfillmentCenterLocation,
    viewPickupLocationData: _viewPickupLocationData,
    addEditFormValues: _addEditFormValues,
    stockLocationData: _stockLocationData,
    ...gridRow
  } = row;
  return gridRow;
});

/** UI PickupLocationGrid column -> SQL table and column mapping. */
export const PICKUP_LOCATION_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  locationName: {
    dbColumn: "PickupLocation.addressNickName",
    recordPaths: ["locationName", "name", "address.city", "address.country"],
  },
  externalIds: {
    dbColumn: "PickupLocation.shippoAddressId",
    recordPaths: ["shippoAddressId", "shipRocketPickupLocationId"],
  },
  status: { dbColumn: "PickupLocation.isDeleted", recordPaths: ["status", "isDeleted"] },
  country: { dbColumn: "Address.country", recordPaths: ["country", "address.country"] },
  productCount: { dbColumn: "ProductVariantPickupLocationMapping.productVariantId", recordPaths: ["productCount", "inventory.uniqueProductsCount"], type: "number" },
  packageCount: { dbColumn: "PackagePickupLocationMapping.packageId", recordPaths: ["packageCount", "inventory.uniquePackagesCount"], type: "number" },
  createdAt: { dbColumn: "PickupLocation.createdAt", recordPaths: ["createdAt"], type: "date" },
};

export const mockPickupLocationService = createMockEntityGridService({
  entityName: "pickup-locations",
  gridType: "pickupLocations",
  initialRows: pickupLocationGridRows,
  columnDbMap: PICKUP_LOCATION_COLUMN_TO_DB_MAP,
});

/** Inline form endpoint, backed by the same pickup-location query used by the showcase. */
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
  return {
    rows: result.rows.map((location: TableRow) => ({
      ...location,
      productStock: location.productStock ?? 0,
      lastRestockedAt: location.lastRestockedAt ?? null,
    })),
    rowCount: result.rowCount,
  };
}

/** One queryable pickup-location endpoint joining Address and inventory mapping tables. */
export function fetchPickupLocations(query: PickupLocationQuery = {}): TableRow[] {
  let rows = query.includeDeleted
    ? pickupLocationRows
    : pickupLocationRows.filter((row) => !Boolean(row.isDeleted));
  if (query.pickupLocationId != null) {
    rows = rows.filter((row) => Number(row.pickupLocationId) === Number(query.pickupLocationId));
  }
  if (query.filterModel) {
    rows = rows.filter((row) =>
      evaluateFilterModelWithDbMap(row, query.filterModel, PICKUP_LOCATION_COLUMN_TO_DB_MAP),
    );
  }
  const start = Math.max(0, query.start ?? 0);
  const end = Math.min(rows.length, query.end ?? start + 10);
  return rows.slice(start, end);
}
