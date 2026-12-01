import { GridLogicOperator } from "@mui/x-data-grid";
import type {
  FetchProductsQuery,
  ProductPickerProduct,
  ProductPickupLocationStock,
  ProductRecord,
  ProductSuggestionsResponse,
  ProductVariantRecord,
  ServerProductSearchResponse,
} from "@simplishelf/opscards";
import serverProductsData from "../data/serverProducts.json";
import serverProductVariantsData from "../data/serverProductVariants.json";
import stockMappingsData from "../data/productVariantPickupLocationStockMapping.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";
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

/** UI ProductGrid column -> database schema column mapping */
export const PRODUCT_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  productDetails: { dbColumn: "products.title", recordPaths: ["title", "productDetails.title", "brand", "sku"] },
  title: { dbColumn: "products.title", recordPaths: ["title", "productDetails.title"] },
  brand: { dbColumn: "products.brand", recordPaths: ["brand"] },
  sku: { dbColumn: "products.sku", recordPaths: ["sku"] },
  category: { dbColumn: "categories.name", recordPaths: ["category"] },
  taxCategory: { dbColumn: "products.tax_category", recordPaths: ["taxCategory"] },
  tags: { dbColumn: "products.tags", recordPaths: ["tags.0.label"] },
  price: { dbColumn: "product_variants.price", recordPaths: ["price", "variants.0.price"], type: "number" },
  createdByUserInfo: { dbColumn: "users.email", recordPaths: ["createdByUserInfo.email", "createdByUserInfo.firstName"] },
  createdAt: { dbColumn: "products.created_at", recordPaths: ["createdAt"], type: "date" },
};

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

const variantsByProductId = new Map<number, ProductVariantRecord[]>();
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
  const variantRecord = {
    ...rawVariant,
    pickupLocations,
    pickupLocationQuantities,
  } as ProductVariantRecord;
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

const productGridRows = joinedProductsDatabase.map((p, index) => {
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
    price: p.price ?? p.variants[0]?.price ?? 0,
    productDetails: {
      title: p.title,
      brand: p.brand,
      sku: p.sku,
      category: p.category,
      images: p.images ?? [],
    },
    taxCategory: p.taxCategoryLabel ?? p.taxCategory,
    isDeleted,
    tags: [
      ...(p.requiresShipping ? [{ label: "Requires shipping", color: "#087d70" }] : []),
      ...(p.isFragile ? [{ label: "Fragile", color: "#b7791f" }] : []),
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
      firstName: creator.firstName,
      lastName: creator.lastName,
      email: creator.email,
      avatarUrl: creator.avatarUrl,
    },
    createdAt: p.createdAt,
    variants: p.variants,
    actions: isDeleted ? ["activate"] : ["view", "edit", "share", "delete"],
  };
});

export const mockProductService = createMockEntityGridService({
  entityName: "products",
  initialRows: productGridRows,
  columnDbMap: PRODUCT_COLUMN_TO_DB_MAP,
  initialViews: [
    {
      id: "outerwear",
      name: "Outerwear",
      filterModel: {
        items: [{ id: "outerwear-category", field: "category", operator: "contains", value: "Outerwear" }],
        logicOperator: GridLogicOperator.And,
      },
    },
    {
      id: "standard-tax",
      name: "Standard tax",
      filterModel: {
        items: [{ id: "tax", field: "taxCategory", operator: "equals", value: "Standard" }],
        logicOperator: GridLogicOperator.And,
      },
    },
  ],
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
