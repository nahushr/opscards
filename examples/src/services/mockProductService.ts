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
import serverProductCategoriesData from "../data/serverProductCategories.json";
import serverProductTaxCategoriesData from "../data/serverProductTaxCategories.json";
import serverProductReturnPoliciesData from "../data/serverProductReturnPolicies.json";
import serverProductVariantImagesData from "../data/serverProductVariantImages.json";
import stockMappingsData from "../data/serverProductVariantPickupLocationMappings.json";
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
  productVariantPickupLocationMappingId: number;
  productVariantId: number;
  pickupLocationId: number;
  availableStock: number;
  itemAvailableFrom: string;
  isActive: boolean;
  lastStockUpdate: string;
}

/**
 * UI ProductGrid & filter-field -> database column mapping matching
 * `ProductFilterQueryBuilder.java` in UltimateCompany-2 (`SimpliShelf-Api`).
 */
export const PRODUCT_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  productId: { dbColumn: "Product.productId", recordPaths: ["productId"], type: "number" },
  productDetails: { dbColumn: "Product.title", recordPaths: ["productDetails.title", "productDetails.brand", "productDetails.sku", "productDetails.category", "title", "brand", "sku", "category"] },
  "productDetails.title": { dbColumn: "Product.title", recordPaths: ["productDetails.title", "title"] },
  "productDetails.brand": { dbColumn: "Product.brand", recordPaths: ["productDetails.brand", "brand"] },
  "productDetails.sku": { dbColumn: "ProductVariant.sku", recordPaths: ["productDetails.sku", "sku", "variants.sku"] },
  "productDetails.category": { dbColumn: "ProductCategory.name", recordPaths: ["productDetails.category", "category", "categoryFullPath"] },
  title: { dbColumn: "Product.title", recordPaths: ["title", "productDetails.title"] },
  brand: { dbColumn: "Product.brand", recordPaths: ["brand", "productDetails.brand"] },
  sku: { dbColumn: "ProductVariant.sku", recordPaths: ["sku", "variants.sku", "productDetails.sku"] },
  category: { dbColumn: "ProductCategory.name", recordPaths: ["category", "categoryFullPath", "productDetails.category"] },
  categoryId: { dbColumn: "Product.categoryId", recordPaths: ["categoryId"], type: "number" },
  taxCategory: { dbColumn: "Product.taxCategory", recordPaths: ["taxCategory", "taxCategoryLabel", "taxCategoryCode"] },
  tags: { dbColumn: "Product.requiresShipping", recordPaths: ["tags.label"] },
  isFragile: { dbColumn: "Product.isFragile", recordPaths: ["isFragile"], type: "boolean" },
  requiresShipping: { dbColumn: "Product.requiresShipping", recordPaths: ["requiresShipping"], type: "boolean" },
  isHazardous: { dbColumn: "ProductVariant.isHazardous", recordPaths: ["isHazardous", "variants.isHazardous"], type: "boolean" },
  isAlcohol: { dbColumn: "ProductVariant.isAlcohol", recordPaths: ["isAlcohol", "variants.isAlcohol"], type: "boolean" },
  isDeleted: { dbColumn: "Product.isDeleted", recordPaths: ["isDeleted"], type: "boolean" },
  orderWarrantyReturns: { dbColumn: "ProductReturnPolicy.returnPolicy", recordPaths: ["orderWarrantyReturns.chips.label", "orderWarrantyReturns.policies.label", "orderWarrantyReturns.policies.title", "warrantyInformation", "returnPolicy"] },
  minOrderQuantity: { dbColumn: "Product.minOrderQuantity", recordPaths: ["minOrderQuantity"], type: "number" },
  maxOrderQuantity: { dbColumn: "Product.maxOrderQuantity", recordPaths: ["maxOrderQuantity"], type: "number" },
  returnWindowDays: { dbColumn: "ProductReturnPolicy.returnWindowDays", recordPaths: ["returnWindowDays"], type: "number" },
  warrantyInformation: { dbColumn: "Product.warrantyInformation", recordPaths: ["warrantyInformation"] },
  returnPolicy: { dbColumn: "ProductReturnPolicy.returnPolicy", recordPaths: ["returnPolicy"] },
  notes: { dbColumn: "Product.notes", recordPaths: ["notes"] },
  createdByUserInfo: { dbColumn: "Product.createdUser", recordPaths: ["createdByUserInfo.fullName", "createdByUserInfo.email", "createdByUserInfo.firstName", "createdByUserInfo.lastName", "createdByUserInfo.loginName"] },
  "createdByUserInfo.fullName": { dbColumn: "User.firstName", recordPaths: ["createdByUserInfo.fullName"] },
  "createdByUserInfo.firstName": { dbColumn: "User.firstName", recordPaths: ["createdByUserInfo.firstName"] },
  "createdByUserInfo.lastName": { dbColumn: "User.lastName", recordPaths: ["createdByUserInfo.lastName"] },
  "createdByUserInfo.email": { dbColumn: "User.email", recordPaths: ["createdByUserInfo.email", "createdByUserInfo.loginName"] },
  "createdByUserInfo.loginName": { dbColumn: "User.loginName", recordPaths: ["createdByUserInfo.loginName", "createdByUserInfo.email"] },
  "createdByUserInfo.timestamp": { dbColumn: "Product.createdAt", recordPaths: ["createdAt"], type: "date" },
  createdAt: { dbColumn: "Product.createdAt", recordPaths: ["createdAt"], type: "date" },
  updatedAt: { dbColumn: "Product.updatedAt", recordPaths: ["modifiedAt", "updatedAt"], type: "date" },

  // Variant fields mapped to `pv.*` & `pvplm.*`
  "variants.sizeLabel": { dbColumn: "ProductVariant.sizeLabel", recordPaths: ["variants.sizeLabel"] },
  "variants.colorLabel": { dbColumn: "ProductVariant.colorLabel", recordPaths: ["variants.colorLabel"] },
  "variants.color": { dbColumn: "ProductVariant.color", recordPaths: ["variants.color"] },
  "variants.sku": { dbColumn: "ProductVariant.sku", recordPaths: ["variants.sku"] },
  "variants.upc": { dbColumn: "ProductVariant.upc", recordPaths: ["variants.upc"] },
  "variants.model": { dbColumn: "ProductVariant.model", recordPaths: ["variants.model"] },
  "variants.certificate": { dbColumn: "ProductVariant.certificate", recordPaths: ["variants.certificate"] },
  "variants.hsCode": { dbColumn: "ProductVariant.hsCode", recordPaths: ["variants.hsCode"] },
  "variants.countryOfManufacture": { dbColumn: "ProductVariant.countryOfManufacture", recordPaths: ["variants.countryOfManufacture"] },
  "variants.condition": { dbColumn: "ProductVariant.condition", recordPaths: ["variants.condition"] },
  "variants.length": { dbColumn: "ProductVariant.length", recordPaths: ["variants.length"], type: "number" },
  "variants.breadth": { dbColumn: "ProductVariant.breadth", recordPaths: ["variants.breadth"], type: "number" },
  "variants.height": { dbColumn: "ProductVariant.height", recordPaths: ["variants.height"], type: "number" },
  "variants.weightKgs": { dbColumn: "ProductVariant.weightKgs", recordPaths: ["variants.weightKgs"], type: "number" },
  "variants.price": { dbColumn: "ProductVariant.price", recordPaths: ["variants.price"], type: "number" },
  "variants.currentPrice": { dbColumn: "ProductVariant.price", recordPaths: ["variants.currentPrice"], type: "number" },
  "variants.discount": { dbColumn: "ProductVariant.discount", recordPaths: ["variants.discount"], type: "number" },
  "variants.isDiscountPercent": { dbColumn: "ProductVariant.isDiscountPercent", recordPaths: ["variants.isDiscountPercent"], type: "boolean" },
  "variants.currency": { dbColumn: "ProductVariant.currency", recordPaths: ["variants.currency"] },
  "variants.pickupLocationId": { dbColumn: "ProductVariantPickupLocationMapping.pickupLocationId", recordPaths: ["variants.pickupLocations.pickupLocationId"], type: "number" },
  "variants.availableStock": { dbColumn: "ProductVariantPickupLocationMapping.availableStock", recordPaths: ["variants.pickupLocations.availableStock"], type: "number" },
  "variants.pickupLocationCount": { dbColumn: "ProductVariantPickupLocationMapping.pickupLocationId", recordPaths: ["variants.pickupLocationCount"], type: "number" },
  "variants.totalPickupStock": { dbColumn: "ProductVariantPickupLocationMapping.availableStock", recordPaths: ["variants.totalPickupStock"], type: "number" },
  "variants.pickupAddressNickName": { dbColumn: "PickupLocation.addressNickName", recordPaths: ["variants.pickupLocations.locationName"] },
  "variants.itemAvailableFrom": { dbColumn: "ProductVariant.itemAvailableFrom", recordPaths: ["variants.itemAvailableFrom"], type: "date" },
  "variants.itemAvailableFromTimezone": { dbColumn: "ProductVariant.itemAvailableFromTimezone", recordPaths: ["variants.itemAvailableFromTimezone"] },
  "variants.expiryDate": { dbColumn: "ProductVariant.expiryDate", recordPaths: ["variants.expiryDate"], type: "date" },
  "variants.dateOfManufacture": { dbColumn: "ProductVariant.dateOfManufacture", recordPaths: ["variants.dateOfManufacture"], type: "date" },
  "variants.itemModified": { dbColumn: "ProductVariant.itemModified", recordPaths: ["variants.itemModified"], type: "boolean" },
  "variants.isAlcohol": { dbColumn: "ProductVariant.isAlcohol", recordPaths: ["variants.isAlcohol"], type: "boolean" },
  "variants.isHazardous": { dbColumn: "ProductVariant.isHazardous", recordPaths: ["variants.isHazardous"], type: "boolean" },
  "variants.descriptionHtml": { dbColumn: "ProductVariant.descriptionHtml", recordPaths: ["variants.descriptionHtml"] },
  "variants.modificationHtml": { dbColumn: "ProductVariant.modificationHtml", recordPaths: ["variants.modificationHtml"] },
  price: { dbColumn: "ProductVariant.price", recordPaths: ["price", "variants.price"], type: "number" },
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
const categoriesDatabase = serverProductCategoriesData as Array<Record<string, any>>;
const taxCategoriesDatabase = serverProductTaxCategoriesData as Array<Record<string, any>>;
const returnPoliciesDatabase = serverProductReturnPoliciesData as Array<Record<string, any>>;
const variantImagesDatabase = serverProductVariantImagesData as Array<Record<string, any>>;
const stockMappingsDatabase = stockMappingsData as StockMappingRow[];

const users = fetchUsers({ start: 0, end: 500 });
const usersById = new Map<number, ServerUserRecord>(users.map((user) => [user.userId, user]));
const usersByEmail = new Map<string, ServerUserRecord>(
  users.map((user) => [user.email.toLowerCase(), user]),
);

const locationsById = new Map(
  fetchPickupLocations({ start: 0, end: 500 }).map((loc) => [loc.pickupLocationId, loc]),
);
const categoriesById = new Map<number, Record<string, any>>(
  categoriesDatabase.map((category) => [Number(category.categoryId), category]),
);
const taxCategoriesByCode = new Map<string, Record<string, any>>(
  taxCategoriesDatabase.map((category) => [String(category.taxCategory), category]),
);
const latestReturnPolicyByProductId = new Map<number, Record<string, any>>();
for (const policy of returnPoliciesDatabase) {
  const productId = Number(policy.productId);
  const current = latestReturnPolicyByProductId.get(productId);
  if (!current || String(policy.effectiveDate) > String(current.effectiveDate)) {
    latestReturnPolicyByProductId.set(productId, policy);
  }
}

const categoryFullPath = (categoryId: number): string => {
  const names: string[] = [];
  const visited = new Set<number>();
  let current = categoriesById.get(categoryId);
  while (current && !visited.has(Number(current.categoryId))) {
    const id = Number(current.categoryId);
    visited.add(id);
    names.unshift(String(current.name));
    current = current.parentId == null ? undefined : categoriesById.get(Number(current.parentId));
  }
  return names.join(" › ");
};

const variantImagesByVariantId = new Map<number, Array<Record<string, any>>>();
for (const image of variantImagesDatabase) {
  const variantId = Number(image.productVariantId);
  const images = variantImagesByVariantId.get(variantId);
  if (images) images.push(image);
  else variantImagesByVariantId.set(variantId, [image]);
}

const stockByVariantId = new Map<number, StockMappingRow[]>();
for (const mapping of stockMappingsDatabase) {
  const list = stockByVariantId.get(mapping.productVariantId);
  if (list) list.push(mapping);
  else stockByVariantId.set(mapping.productVariantId, [mapping]);
}

const variantsByProductId = new Map<number, Array<ProductVariantRecord & Record<string, unknown>>>();
for (const rawVariant of variantsDatabase) {
  const mappings = (stockByVariantId.get(Number(rawVariant.productVariantId)) ?? [])
    .filter((mapping) => locationsById.has(mapping.pickupLocationId));
  const pickupLocations: ProductPickupLocationStock[] = mappings.map((m) => ({
    pickupLocationId: m.pickupLocationId,
    locationName: locationsById.get(m.pickupLocationId)?.locationName ?? `Location #${m.pickupLocationId}`,
    availableStock: Number(m.availableStock),
    productCount: Number(locationsById.get(m.pickupLocationId)?.productCount ?? 0),
    packageCount: Number(locationsById.get(m.pickupLocationId)?.packageCount ?? 0),
    packageQuantity: Number(locationsById.get(m.pickupLocationId)?.packageQuantity ?? 0),
    lastRestockDate: m.lastStockUpdate,
  }));
  const pickupLocationQuantities = Object.fromEntries(
    mappings.map((m) => [m.pickupLocationId, Number(m.availableStock)]),
  );
  const price = Number(rawVariant.price ?? 0);
  const discount = Number(rawVariant.discount ?? 0);
  const currentPrice = Boolean(rawVariant.isDiscountPercent)
    ? Math.max(0, Number((price * (1 - Math.min(discount, 100) / 100)).toFixed(2)))
    : Math.max(0, Number((price - discount).toFixed(2)));
  const packagingLabel = String(rawVariant.notes ?? "").match(/allocation in ([^(]+) \(/i)?.[1]?.trim();
  const totalPickupStock = pickupLocations.reduce((sum, l) => sum + Number(l.availableStock ?? 0), 0);
  const images = Object.fromEntries(
    (variantImagesByVariantId.get(Number(rawVariant.productVariantId)) ?? [])
      .sort((left, right) => Number(left.sortOrder) - Number(right.sortOrder))
      .map((image) => [String(image.imageType), String(image.imageUrl)]),
  );

  const variantRecord = {
    ...rawVariant,
    packagingLabel,
    currentPrice,
    images,
    availableQuantity: totalPickupStock,
    pickupLocations,
    pickupLocationQuantities,
    pickupLocationCount: pickupLocations.length,
    totalPickupStock,
  } as unknown as ProductVariantRecord & Record<string, unknown>;
  const list = variantsByProductId.get(Number(rawVariant.productId));
  if (list) list.push(variantRecord);
  else variantsByProductId.set(Number(rawVariant.productId), [variantRecord]);
}

const resolveUser = (userRef: number | string | undefined): ServerUserRecord => {
  if (typeof userRef === "number") return usersById.get(userRef) ?? users[0];
  if (typeof userRef === "string") return usersByEmail.get(userRef.toLowerCase()) ?? users[0];
  return users[0];
};

const joinedProductsDatabase: ProductRecord[] = productsDatabase.map((p) => {
  const variants = variantsByProductId.get(Number(p.productId)) ?? [];
  const primaryVariant = variants[0];
  const policy = latestReturnPolicyByProductId.get(Number(p.productId));
  const creator = resolveUser(p.createdUser);
  const modifier = resolveUser(p.modifiedUser);
  const taxCategory = taxCategoriesByCode.get(String(p.taxCategory));
  const fullPath = categoryFullPath(Number(p.categoryId));
  const productImages = Object.entries(primaryVariant?.images ?? {}).map(([label, url]) => ({
    url,
    label,
  }));
  return {
    productId: Number(p.productId),
    title: String(p.title),
    brand: String(p.brand),
    sku: String(primaryVariant?.sku ?? ""),
    currency: String(primaryVariant?.currency ?? "USD"),
    price: Number(primaryVariant?.price ?? 0),
    discount: Number(primaryVariant?.discount ?? 0),
    isDiscountPercent: Boolean(primaryVariant?.isDiscountPercent),
    category: fullPath.split(" › ").at(-1) ?? "",
    categoryFullPath: fullPath,
    categoryId: Number(p.categoryId),
    taxCategory: String(p.taxCategory),
    taxCategoryLabel: String(taxCategory?.displayName ?? p.taxCategory),
    isFragile: Boolean(p.isFragile),
    requiresShipping: Boolean(p.requiresShipping),
    isHazardous: variants.some((variant) => Boolean(variant.isHazardous)),
    isAlcohol: variants.some((variant) => Boolean(variant.isAlcohol)),
    isDeleted: Boolean(p.isDeleted),
    minOrderQuantity: Number(p.minOrderQuantity),
    maxOrderQuantity: Number(p.maxOrderQuantity),
    returnWindowDays: Number(policy?.returnWindowDays ?? 0),
    descriptionHtml: String(primaryVariant?.descriptionHtml ?? ""),
    warrantyInformation: String(p.warrantyInformation ?? ""),
    returnPolicy: String(policy?.returnPolicy ?? ""),
    notes: String(p.notes ?? ""),
    createdAt: String(p.createdAt),
    modifiedAt: String(p.updatedAt),
    images: productImages,
    createdBy: { name: creator.name, email: creator.email },
    modifiedBy: { name: modifier.name, email: modifier.email },
    variants,
  };
});

const productGridRows: GridValidRowModel[] = joinedProductsDatabase.map((p, index) => {
  const raw = productsDatabase[index];
  const creator = resolveUser(raw.createdUser);
  const isDeleted = Boolean(p.isDeleted);
  return {
    id: `prd-${p.productId}`,
    productId: p.productId,
    title: p.title,
    brand: p.brand,
    sku: p.sku,
    category: p.category,
    categoryFullPath: p.categoryFullPath,
    categoryId: p.categoryId,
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
    productDetails: {
      title: p.title,
      brand: p.brand,
      sku: p.sku,
      category: p.category,
      images: p.images,
    },
    taxCategory: p.taxCategory,
    taxCategoryLabel: p.taxCategoryLabel,
    taxCategoryCode: p.taxCategory,
    tags: [
      ...(p.requiresShipping ? [{ label: "Requires shipping", color: "#087d70" }] : []),
      ...(p.isFragile ? [{ label: "Fragile", color: "#b7791f" }] : []),
      ...(p.isHazardous ? [{ label: "Hazardous", color: "#c2410c" }] : []),
      ...(p.isAlcohol ? [{ label: "Alcohol", color: "#7e22ce" }] : []),
      ...(isDeleted ? [{ label: "Deleted", color: "#be123c" }] : []),
    ],
    orderWarrantyReturns: {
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

/** ProductGrid rows stocked at one pickup location, with unrelated variants removed. */
export function fetchProductGridRowsByPickupLocation(
  pickupLocationId: number | string,
): GridValidRowModel[] {
  const locationId = Number(pickupLocationId);
  if (!Number.isFinite(locationId)) return [];

  return productGridRows.flatMap((row) => {
    // Static inventory dialogs hide the include-deleted control, so their data
    // source must apply the same active-only rule as server-backed product grids.
    if (Boolean(row.isDeleted)) return [];

    const variants = Array.isArray(row.variants)
      ? (row.variants as Array<Record<string, unknown>>)
      : [];
    const matchingVariants = variants.flatMap((variant) => {
      const pickupLocations = Array.isArray(variant.pickupLocations)
        ? (variant.pickupLocations as Array<Record<string, unknown>>)
        : [];
      const matchingLocations = pickupLocations.filter(
        (location) => Number(location.pickupLocationId) === locationId,
      );
      if (matchingLocations.length === 0) return [];

      const stock = Number(matchingLocations[0].availableStock ?? 0);
      return [{
        ...variant,
        pickupLocations: matchingLocations,
        pickupLocationQuantities: { [locationId]: stock },
        pickupLocationCount: matchingLocations.length,
        totalPickupStock: stock,
        availableQuantity: stock,
      }];
    });

    return matchingVariants.length > 0 ? [{ ...row, variants: matchingVariants }] : [];
  });
}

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

/** Joins the Product, variant, category, policy, image, and inventory tables. */
export function fetchProducts(query: FetchProductsQuery = {}): ProductRecord[] {
  let matchingProducts = query.multiVariantOnly
    ? joinedProductsDatabase.filter((p) => p.variants.length >= 3)
    : joinedProductsDatabase;
  if (query.productId != null) {
    matchingProducts = matchingProducts.filter((product) => product.productId === Number(query.productId));
  }
  if (query.pickupLocationId != null) {
    const locationId = Number(query.pickupLocationId);
    matchingProducts = matchingProducts.filter((product) =>
      product.variants.some((variant) =>
        variant.pickupLocations.some((location) => location.pickupLocationId === locationId),
      ),
    );
  }
  if (query.search?.trim()) {
    const search = query.search.trim().toLowerCase();
    matchingProducts = matchingProducts.filter((product) =>
      [product.title, product.brand, product.sku, product.category, ...product.variants.map((variant) => variant.sku)]
        .some((value) => String(value ?? "").toLowerCase().includes(search)),
    );
  }
  if (query.filterModel) {
    const matchedRows = filterProductRows(
      productGridRows.filter((row) => matchingProducts.some((product) => product.productId === Number(row.productId))),
      query.filterModel,
      PRODUCT_COLUMN_TO_DB_MAP,
    );
    const matchesByProductId = new Map(
      matchedRows.map((row) => [
        Number(row.productId),
        (row as Record<string, any>).variants as Array<Record<string, any>>,
      ]),
    );
    matchingProducts = matchingProducts.flatMap((product) => {
      const matchedVariants = matchesByProductId.get(product.productId);
      if (!matchedVariants) return [];
      const matchedVariantIds = new Set(matchedVariants.map((variant) => Number(variant.productVariantId)));
      return [{
        ...product,
        variants: product.variants.filter((variant) => matchedVariantIds.has(variant.productVariantId)),
      }];
    });
  }
  const start = Math.max(0, query.start ?? 0);
  const end = Math.min(matchingProducts.length, query.end ?? start + 10);
  return matchingProducts.slice(start, end);
}
