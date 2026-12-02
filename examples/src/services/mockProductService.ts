import type { GridValidRowModel } from "@mui/x-data-grid";
import type {
  FetchProductsQuery,
  ProductPickerProduct,
  ProductPickupLocationStock,
  ProductRecord,
  ProductSuggestionsResponse,
  ProductVariantRecord,
  ServerProductSearchResponse,
  SuperDataGridFilterModel,
  SuperDataGridFilterRule,
} from "@simplishelf/opscards";
import serverProductsData from "../data/serverProducts.json";
import serverProductVariantsData from "../data/serverProductVariants.json";
import stockMappingsData from "../data/productVariantPickupLocationStockMapping.json";
import {
  createMockEntityGridService,
  evaluateFilterModelWithDbMap,
  evaluateValuesAgainstOperator,
  getValuesByDotPath,
  type DbColumnMappingTable,
} from "./mockGridQueryHelper";
import { fetchPickupLocations } from "./mockPickupLocationService";
import { fetchUsers, type ServerUserRecord } from "./mockUserService";

interface StockMappingRow {
  id: number;
  productVariantId: number;
  pickupLocationId: number;
  quantity: number;
  packageQuantity: number;
  lastRestocked: string;
}

/**
 * UI ProductGrid & filter-field -> database column mapping matching
 * `ProductFilterQueryBuilder.java` in UltimateCompany-2 (`SimpliShelf-Api`).
 */
export const PRODUCT_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  productId: { dbColumn: "p.product_id", recordPaths: ["productId"], type: "number" },
  productDetails: { dbColumn: "p.title", recordPaths: ["productDetails.title", "productDetails.brand", "productDetails.sku", "productDetails.category", "title", "brand", "sku", "category"] },
  "productDetails.title": { dbColumn: "p.title", recordPaths: ["productDetails.title", "title"] },
  "productDetails.brand": { dbColumn: "p.brand", recordPaths: ["productDetails.brand", "brand"] },
  "productDetails.sku": { dbColumn: "p.sku", recordPaths: ["productDetails.sku", "sku", "variants.sku"] },
  "productDetails.category": { dbColumn: "c.name", recordPaths: ["productDetails.category", "category", "categoryFullPath"] },
  title: { dbColumn: "p.title", recordPaths: ["title", "productDetails.title"] },
  brand: { dbColumn: "p.brand", recordPaths: ["brand", "productDetails.brand"] },
  sku: { dbColumn: "pv.sku", recordPaths: ["sku", "variants.sku", "productDetails.sku"] },
  category: { dbColumn: "c.name", recordPaths: ["category", "categoryFullPath", "productDetails.category"] },
  categoryId: { dbColumn: "p.category_id", recordPaths: ["categoryId"], type: "number" },
  taxCategory: { dbColumn: "p.tax_category", recordPaths: ["taxCategory", "taxCategoryLabel", "taxCategoryCode"] },
  tags: { dbColumn: "p.tags", recordPaths: ["tags.label"] },
  isFragile: { dbColumn: "p.is_fragile", recordPaths: ["isFragile"], type: "boolean" },
  requiresShipping: { dbColumn: "p.requires_shipping", recordPaths: ["requiresShipping"], type: "boolean" },
  isHazardous: { dbColumn: "pv.is_hazardous", recordPaths: ["isHazardous", "variants.isHazardous"], type: "boolean" },
  isAlcohol: { dbColumn: "pv.is_alcohol", recordPaths: ["isAlcohol", "variants.isAlcohol"], type: "boolean" },
  isDeleted: { dbColumn: "p.is_deleted", recordPaths: ["isDeleted"], type: "boolean" },
  orderWarrantyReturns: { dbColumn: "p.return_policy", recordPaths: ["orderWarrantyReturns.chips.label", "orderWarrantyReturns.policies.label", "orderWarrantyReturns.policies.title", "warrantyInformation", "returnPolicy"] },
  minOrderQuantity: { dbColumn: "p.min_order_quantity", recordPaths: ["minOrderQuantity"], type: "number" },
  maxOrderQuantity: { dbColumn: "p.max_order_quantity", recordPaths: ["maxOrderQuantity"], type: "number" },
  returnWindowDays: { dbColumn: "prp.return_window_days", recordPaths: ["returnWindowDays"], type: "number" },
  warrantyInformation: { dbColumn: "p.warranty_information", recordPaths: ["warrantyInformation"] },
  returnPolicy: { dbColumn: "prp.return_policy", recordPaths: ["returnPolicy"] },
  notes: { dbColumn: "p.notes", recordPaths: ["notes"] },
  createdByUserInfo: { dbColumn: "p.created_user", recordPaths: ["createdByUserInfo.fullName", "createdByUserInfo.email", "createdByUserInfo.firstName", "createdByUserInfo.lastName", "createdByUserInfo.loginName"] },
  "createdByUserInfo.fullName": { dbColumn: "u.first_name", recordPaths: ["createdByUserInfo.fullName"] },
  "createdByUserInfo.firstName": { dbColumn: "u.first_name", recordPaths: ["createdByUserInfo.firstName"] },
  "createdByUserInfo.lastName": { dbColumn: "u.last_name", recordPaths: ["createdByUserInfo.lastName"] },
  "createdByUserInfo.email": { dbColumn: "u.email", recordPaths: ["createdByUserInfo.email", "createdByUserInfo.loginName"] },
  "createdByUserInfo.loginName": { dbColumn: "u.login_name", recordPaths: ["createdByUserInfo.loginName", "createdByUserInfo.email"] },
  "createdByUserInfo.timestamp": { dbColumn: "p.created_at", recordPaths: ["createdAt"], type: "date" },
  createdAt: { dbColumn: "p.created_at", recordPaths: ["createdAt"], type: "date" },
  updatedAt: { dbColumn: "p.updated_at", recordPaths: ["modifiedAt", "updatedAt"], type: "date" },

  // Variant fields mapped to `pv.*` & `pvplm.*`
  "variants.sizeLabel": { dbColumn: "pv.size_label", recordPaths: ["variants.sizeLabel"] },
  "variants.colorLabel": { dbColumn: "pv.color_label", recordPaths: ["variants.colorLabel"] },
  "variants.color": { dbColumn: "pv.color", recordPaths: ["variants.color"] },
  "variants.packagingLabel": { dbColumn: "pv.packaging_label", recordPaths: ["variants.packagingLabel", "variants.packageType"] },
  "variants.packageType": { dbColumn: "pv.package_type", recordPaths: ["variants.packageType", "variants.packagingLabel"] },
  "variants.sku": { dbColumn: "pv.sku", recordPaths: ["variants.sku"] },
  "variants.upc": { dbColumn: "pv.upc", recordPaths: ["variants.upc"] },
  "variants.model": { dbColumn: "pv.model", recordPaths: ["variants.model"] },
  "variants.certificate": { dbColumn: "pv.certificate", recordPaths: ["variants.certificate"] },
  "variants.hsCode": { dbColumn: "pv.hs_code", recordPaths: ["variants.hsCode"] },
  "variants.countryOfManufacture": { dbColumn: "pv.country_of_manufacture", recordPaths: ["variants.countryOfManufacture"] },
  "variants.condition": { dbColumn: "pv.condition", recordPaths: ["variants.condition"] },
  "variants.length": { dbColumn: "pv.length", recordPaths: ["variants.length"], type: "number" },
  "variants.breadth": { dbColumn: "pv.breadth", recordPaths: ["variants.breadth"], type: "number" },
  "variants.height": { dbColumn: "pv.height", recordPaths: ["variants.height"], type: "number" },
  "variants.weightKgs": { dbColumn: "pv.weight_kgs", recordPaths: ["variants.weightKgs"], type: "number" },
  "variants.price": { dbColumn: "pv.price", recordPaths: ["variants.price"], type: "number" },
  "variants.currentPrice": { dbColumn: "pv.current_price", recordPaths: ["variants.currentPrice"], type: "number" },
  "variants.discount": { dbColumn: "pv.discount", recordPaths: ["variants.discount"], type: "number" },
  "variants.isDiscountPercent": { dbColumn: "pv.is_discount_percent", recordPaths: ["variants.isDiscountPercent"], type: "boolean" },
  "variants.currency": { dbColumn: "pv.currency", recordPaths: ["variants.currency"] },
  "variants.pickupLocationId": { dbColumn: "pvplm.pickup_location_id", recordPaths: ["variants.pickupLocations.pickupLocationId"], type: "number" },
  "variants.availableStock": { dbColumn: "pvplm.available_stock", recordPaths: ["variants.pickupLocations.availableStock"], type: "number" },
  "variants.pickupLocationCount": { dbColumn: "pvplm.location_count", recordPaths: ["variants.pickupLocationCount"], type: "number" },
  "variants.totalPickupStock": { dbColumn: "pvplm.total_stock", recordPaths: ["variants.totalPickupStock"], type: "number" },
  "variants.pickupAddressNickName": { dbColumn: "pl.address_nick_name", recordPaths: ["variants.pickupLocations.locationName"] },
  "variants.itemAvailableFrom": { dbColumn: "pv.item_available_from", recordPaths: ["variants.itemAvailableFrom"], type: "date" },
  "variants.itemAvailableFromTimezone": { dbColumn: "pv.item_available_from_timezone", recordPaths: ["variants.itemAvailableFromTimezone"] },
  "variants.expiryDate": { dbColumn: "pv.expiry_date", recordPaths: ["variants.expiryDate"], type: "date" },
  "variants.dateOfManufacture": { dbColumn: "pv.date_of_manufacture", recordPaths: ["variants.dateOfManufacture"], type: "date" },
  "variants.itemModified": { dbColumn: "pv.item_modified", recordPaths: ["variants.itemModified"], type: "boolean" },
  "variants.isAlcohol": { dbColumn: "pv.is_alcohol", recordPaths: ["variants.isAlcohol"], type: "boolean" },
  "variants.isHazardous": { dbColumn: "pv.is_hazardous", recordPaths: ["variants.isHazardous"], type: "boolean" },
  "variants.descriptionHtml": { dbColumn: "pv.description_html", recordPaths: ["variants.descriptionHtml"] },
  "variants.modificationHtml": { dbColumn: "pv.modification_html", recordPaths: ["variants.modificationHtml"] },
  price: { dbColumn: "pv.price", recordPaths: ["price", "variants.price"], type: "number" },
};

const VARIANT_SCOPED_FIELDS = new Set([
  "priceDetails",
  "productCompliance",
  "manufactureFulfillmentProfile",
  "pickupLocationId",
  "price",
  "discount",
  "isDiscountPercent",
  "currentPrice",
  "sku",
  "sizeLabel",
  "color",
  "colorLabel",
  "condition",
  "countryOfManufacture",
  "model",
  "upc",
  "length",
  "breadth",
  "height",
  "weightKgs",
  "itemModified",
  "itemAvailableFrom",
  "itemAvailableFromTimezone",
]);

function isVariantScopedField(field?: string): boolean {
  if (!field) return false;
  return field.startsWith("variants.") || VARIANT_SCOPED_FIELDS.has(field);
}

function modelHasVariantScope(filterModel: SuperDataGridFilterModel): boolean {
  if (filterModel.filterQuery) {
    const hasInGroup = (rules: readonly (SuperDataGridFilterRule | { rules: unknown[] })[]): boolean =>
      rules.some((entry) =>
        "rules" in entry
          ? hasInGroup(entry.rules as readonly (SuperDataGridFilterRule | { rules: unknown[] })[])
          : isVariantScopedField((entry as SuperDataGridFilterRule).field),
      );
    return hasInGroup(filterModel.filterQuery.rules);
  }
  return (filterModel.items ?? []).some((item) => isVariantScopedField(item.field));
}

const CONDITION_LABELS: Record<string, string> = {
  NEW_WITH_TAGS: "New with Tags",
  NEW_WITHOUT_TAGS: "New without Tags",
  NEW_WITH_DEFECTS: "New with Defects",
  PRE_OWNED: "Pre-Owned",
  PRE_OWNED_WITH_DEFECTS: "Pre-Owned with Defects",
  LIKE_NEW: "Like New",
  USED_WITH_DEFECTS: "Used with Defects",
};

function customProductRuleMatcher(
  row: Record<string, unknown>,
  rule: { field?: string; operator?: string; value?: unknown },
): boolean | undefined {
  const field = rule.field ?? "";
  const op = rule.operator;
  const val = rule.value;
  const variants = (row.variants as Array<Record<string, unknown>> | undefined) ?? [];

  if (field === "productDetails") {
    const productTexts = [
      row.productId,
      row.title,
      row.brand,
      row.category,
      row.categoryFullPath,
      row.categoryId,
      row.taxCategory,
      row.taxCategoryLabel,
      row.notes,
      row.warrantyInformation,
      row.minOrderQuantity,
      row.maxOrderQuantity,
      row.requiresShipping,
      row.isFragile,
    ].filter((v) => v !== undefined && v !== null);
    const variantTexts = variants.flatMap((v) => [
      v.productVariantId,
      v.sku,
      v.upc,
      v.model,
      v.sizeLabel,
      v.colorLabel,
      v.color,
      v.packagingLabel,
      v.packageType,
      v.condition,
      v.countryOfManufacture,
      v.certificate,
      v.hsCode,
      v.price,
      v.currentPrice,
      v.currency,
      v.discount,
      v.descriptionHtml,
      v.modificationHtml,
    ]).filter((v) => v !== undefined && v !== null);
    return evaluateValuesAgainstOperator([...productTexts, ...variantTexts], op, val, "string");
  }

  if (field === "productCompliance") {
    const labels = variants.flatMap((v) => [
      `Modified: ${v.itemModified ? "Yes" : "No"}`,
      `Alcohol: ${v.isAlcohol ? "Yes" : "No"}`,
      `Hazardous: ${v.isHazardous ? "Yes" : "No"}`,
    ]);
    return evaluateValuesAgainstOperator(labels, op, val, "string");
  }

  if (field === "priceDetails") {
    const prices = variants.flatMap((v) => [
      v.price,
      v.currentPrice,
      v.currency,
      v.discount,
      v.isDiscountPercent ? "percent" : "amount",
    ]).filter((x) => x !== undefined && x !== null);
    return evaluateValuesAgainstOperator(prices, op, val, "string");
  }

  if (field === "manufactureFulfillmentProfile") {
    const values = [
      row.brand,
      row.returnWindowDays,
      row.returnWindowDays ? `${row.returnWindowDays} days` : "none",
      ...variants.flatMap((v) => [
        v.model,
        v.condition,
        CONDITION_LABELS[String(v.condition ?? "")] ?? v.condition,
        v.countryOfManufacture,
      ]),
    ].filter((x) => x !== undefined && x !== null);
    return evaluateValuesAgainstOperator(values, op, val, "string");
  }

  // Fallback for variant fields written without `variants.` prefix (legacy views)
  if (isVariantScopedField(field) && !field.startsWith("variants.")) {
    const directValues = getValuesByDotPath(row, field);
    const variantValues = variants.flatMap((v) => getValuesByDotPath(v, field));
    const combined = [...directValues, ...variantValues];
    const mapping = PRODUCT_COLUMN_TO_DB_MAP[`variants.${field}`] ?? PRODUCT_COLUMN_TO_DB_MAP[field];
    return evaluateValuesAgainstOperator(combined, op, val, mapping?.type);
  }

  return undefined;
}

const productsDatabase = serverProductsData as Array<Record<string, any>>;
const variantsDatabase = serverProductVariantsData as Array<Record<string, any>>;
const stockMappingsDatabase = stockMappingsData as StockMappingRow[];

const usersById = new Map<number, ServerUserRecord>(
  fetchUsers({ start: 0, end: 500 }).map((user) => [user.userId, user]),
);

const locationsById = new Map(
  fetchPickupLocations({ start: 0, end: 500 }).map((loc) => [loc.pickupLocationId, loc]),
);

const stockByVariantId = new Map<number, StockMappingRow[]>();
for (const mapping of stockMappingsDatabase) {
  const list = stockByVariantId.get(mapping.productVariantId);
  if (list) list.push(mapping);
  else stockByVariantId.set(mapping.productVariantId, [mapping]);
}

const variantsByProductId = new Map<number, Array<ProductVariantRecord & Record<string, unknown>>>();
for (const rawVariant of variantsDatabase) {
  const mappings = stockByVariantId.get(Number(rawVariant.productVariantId)) ?? [];
  const pickupLocations: ProductPickupLocationStock[] = mappings.map((m) => ({
    pickupLocationId: m.pickupLocationId,
    locationName: locationsById.get(m.pickupLocationId)?.locationName ?? `Location #${m.pickupLocationId}`,
    availableStock: m.quantity,
    packageQuantity: m.packageQuantity,
    lastRestockDate: m.lastRestocked,
  }));
  const pickupLocationQuantities = Object.fromEntries(
    mappings.map((m) => [m.pickupLocationId, m.quantity]),
  );
  const price = Number(rawVariant.price ?? 0);
  const discount = Number(rawVariant.discount ?? 0);
  const currentPrice =
    rawVariant.currentPrice ??
    (rawVariant.isDiscountPercent
      ? Math.max(0, Number((price * (1 - Math.min(discount, 100) / 100)).toFixed(2)))
      : Math.max(0, Number((price - discount).toFixed(2))));
  const totalPickupStock = pickupLocations.reduce((sum, l) => sum + Number(l.availableStock ?? 0), 0);

  const variantRecord = {
    ...rawVariant,
    currentPrice,
    pickupLocations,
    pickupLocationQuantities,
    pickupLocationCount: pickupLocations.length,
    totalPickupStock,
  } as ProductVariantRecord & Record<string, unknown>;
  const list = variantsByProductId.get(Number(rawVariant.productId));
  if (list) list.push(variantRecord);
  else variantsByProductId.set(Number(rawVariant.productId), [variantRecord]);
}

const resolveUser = (userId: number | undefined): ServerUserRecord =>
  (userId != null ? usersById.get(userId) : undefined) ?? fetchUsers({ start: 0, end: 1 })[0];

const joinedProductsDatabase: ProductRecord[] = productsDatabase.map((p) => {
  const creator = resolveUser(p.createdByUserId);
  const modifier = resolveUser(p.modifiedByUserId);
  return {
    ...(p as Omit<ProductRecord, "createdBy" | "modifiedBy" | "variants">),
    createdBy: { name: creator.name, email: creator.email },
    modifiedBy: { name: modifier.name, email: modifier.email },
    variants: variantsByProductId.get(Number(p.productId)) ?? [],
  };
});

const productGridRows: GridValidRowModel[] = joinedProductsDatabase.map((p, index) => {
  const raw = productsDatabase[index];
  const creator = resolveUser(raw.createdByUserId);
  const isDeleted = Boolean(p.isDeleted);
  return {
    id: `prd-${p.productId}`,
    productId: p.productId,
    title: p.title,
    brand: p.brand,
    sku: p.sku,
    category: p.category,
    categoryFullPath: raw.categoryFullPath ?? p.category,
    categoryId: raw.categoryId,
    price: p.price ?? p.variants[0]?.price ?? 0,
    minOrderQuantity: p.minOrderQuantity,
    maxOrderQuantity: p.maxOrderQuantity,
    returnWindowDays: p.returnWindowDays,
    warrantyInformation: p.warrantyInformation,
    returnPolicy: p.returnPolicy,
    requiresShipping: Boolean(p.requiresShipping),
    isFragile: Boolean(p.isFragile),
    isHazardous: Boolean(p.isHazardous),
    isAlcohol: Boolean(p.isAlcohol),
    notes: p.notes,
    isDeleted,
    productDetails: raw.productDetails ?? {
      title: p.title,
      brand: p.brand,
      sku: p.sku,
      category: p.category,
      images: p.images ?? [],
    },
    taxCategory: p.taxCategoryLabel ?? p.taxCategory,
    taxCategoryLabel: p.taxCategoryLabel,
    taxCategoryCode: p.taxCategory,
    tags: raw.tags ?? [
      ...(p.requiresShipping ? [{ label: "Requires shipping", color: "#087d70" }] : []),
      ...(p.isFragile ? [{ label: "Fragile", color: "#b7791f" }] : []),
      ...(p.isHazardous ? [{ label: "Hazardous", color: "#c2410c" }] : []),
      ...(p.isAlcohol ? [{ label: "Alcohol", color: "#7e22ce" }] : []),
      ...(isDeleted ? [{ label: "Deleted", color: "#be123c" }] : []),
    ],
    orderWarrantyReturns: raw.orderWarrantyReturns ?? {
      chips: [
        { label: `Min · ${p.minOrderQuantity}`, tone: "slate" as const },
        { label: `Max · ${p.maxOrderQuantity}`, tone: "slate" as const },
      ],
      policies: [
        { label: "Warranty", title: "Warranty information", tone: "green" as const, html: p.warrantyInformation },
        { label: `Return policy · ${p.returnWindowDays} days`, title: "Return policy", tone: "amber" as const, html: p.returnPolicy },
      ],
    },
    createdByUserInfo: {
      fullName: `${creator.firstName} ${creator.lastName}`.trim(),
      firstName: creator.firstName,
      lastName: creator.lastName,
      email: creator.email,
      loginName: creator.email,
      avatarUrl: creator.avatarUrl,
    },
    createdAt: p.createdAt,
    modifiedAt: p.modifiedAt,
    variants: p.variants,
    actions: isDeleted ? ["activate"] : ["view", "edit", "share", "delete"],
  };
});

/**
 * Product-aware server filter engine replicating `ProductFilterQueryBuilder.java`:
 * Supports nested AND/OR `filterQuery` groups, composite column predicates, and
 * variant-scoped EXISTS + variant trimming so all conditions on variant fields must
 * hold on the same matching variant(s).
 */
function filterProductRows(
  rows: readonly GridValidRowModel[],
  filterModel: SuperDataGridFilterModel,
  columnDbMap: DbColumnMappingTable,
): GridValidRowModel[] {
  const hasVariantScope = modelHasVariantScope(filterModel);

  return rows.flatMap((row) => {
    const record = row as Record<string, unknown>;
    if (!hasVariantScope) {
      return evaluateFilterModelWithDbMap(record, filterModel, columnDbMap, customProductRuleMatcher)
        ? [row]
        : [];
    }

    const variants = (record.variants as Array<Record<string, unknown>> | undefined) ?? [];
    if (!variants.length) {
      return evaluateFilterModelWithDbMap(record, filterModel, columnDbMap, customProductRuleMatcher)
        ? [row]
        : [];
    }

    const matchingVariants = variants.filter((variant) => {
      const scopedRecord = { ...record, variants: [variant] };
      return evaluateFilterModelWithDbMap(
        scopedRecord,
        filterModel,
        columnDbMap,
        customProductRuleMatcher,
      );
    });

    if (matchingVariants.length === 0) return [];
    // Parity with ProductFilterQueryBuilder#findMatchingVariantIds: return only matching variants for the row
    return [{ ...row, variants: matchingVariants }];
  });
}

export const mockProductService = createMockEntityGridService({
  entityName: "products",
  gridType: "products",
  initialRows: productGridRows,
  columnDbMap: PRODUCT_COLUMN_TO_DB_MAP,
  customFilterRows: filterProductRows,
  delayMs: 80,
});

/** Replicates server-side search API call (1,000 products + variants tables in JSON). */
export async function searchProductsServerApi(
  query: string,
  options?: { page?: number; limit?: number; category?: string },
): Promise<ServerProductSearchResponse> {
  const page = Math.max(1, Number(options?.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(options?.limit) || 24));
  const category = options?.category ? String(options.category).toLowerCase() : undefined;
  const normalizedQuery = String(query || "").trim().toLowerCase();

  await new Promise((resolve) => setTimeout(resolve, 650));

  let matched = joinedProductsDatabase;
  if (category && category !== "all") {
    matched = matched.filter((p) => String(p.category || "").toLowerCase() === category);
  }
  if (normalizedQuery) {
    matched = matched.filter((product) => {
      const variantSkus = product.variants.map((v) => v.sku);
      const variantLabels = product.variants.flatMap((v) => [v.sizeLabel, v.colorLabel, v.packagingLabel]);
      return [product.title, product.brand, product.sku, product.category, ...variantSkus, ...variantLabels]
        .some((val) => String(val ?? "").toLowerCase().includes(normalizedQuery));
    });
  }

  const offset = (page - 1) * limit;
  return {
    products: matched.slice(offset, offset + limit) as unknown as ProductPickerProduct[],
    total: matched.length,
    query: normalizedQuery,
    serverTimeMs: 650,
    page,
    limit,
  };
}

/** Fast typeahead suggestions API replicating live search bar autocomplete. */
export async function getProductSuggestionsApi(query: string): Promise<ProductSuggestionsResponse> {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return { query, queries: [], products: [], categories: [] };

  const matched = joinedProductsDatabase.filter((p) =>
    String(p.title ?? "").toLowerCase().includes(normalized) ||
    (p.brand && String(p.brand).toLowerCase().includes(normalized)) ||
    (p.sku && String(p.sku).toLowerCase().includes(normalized)),
  );

  const querySet = new Set<string>();
  const categorySet = new Set<string>();
  matched.forEach((p) => {
    querySet.add(p.title);
    if (p.category) categorySet.add(p.category);
    if (p.brand) querySet.add(`${p.brand} ${normalized}`);
  });

  return {
    query,
    queries: Array.from(querySet).slice(0, 6),
    products: matched.slice(0, 3).map((p) => ({
      productId: p.productId,
      title: p.title,
      brand: p.brand,
      price: p.price,
      currency: p.currency,
      thumbnail: p.images?.[0]?.url,
      category: p.category,
    })),
    categories: Array.from(categorySet).slice(0, 3),
  };
}

/** Single fetch endpoint for serverProducts.json + serverProductVariants.json + productVariantPickupLocationStockMapping.json. */
export function fetchProducts(query: FetchProductsQuery = {}): ProductRecord[] {
  const source = query.multiVariantOnly
    ? joinedProductsDatabase.filter((p) => p.variants.length >= 3)
    : joinedProductsDatabase;
  const start = Math.max(0, query.start ?? 0);
  const end = Math.min(source.length, query.end ?? start + 10);
  return source.slice(start, end);
}
