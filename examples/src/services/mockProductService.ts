import { GridLogicOperator } from "@mui/x-data-grid";
import type { ProductPickerProduct } from "@simplishelf/opscards";
import serverProductsData from "../data/serverProducts1000.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

export interface ProductSuggestionItem {
  productId: number;
  title: string;
  brand?: string;
  price?: number;
  currency?: string;
  thumbnail?: string;
  category?: string;
}

export interface ProductSuggestionsResponse {
  query: string;
  queries: string[];
  products: ProductSuggestionItem[];
  categories: string[];
}

export interface ServerSearchResponse {
  products: ProductPickerProduct[];
  total: number;
  query: string;
  serverTimeMs: number;
  page: number;
  limit: number;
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

const productsDatabase: ProductPickerProduct[] = serverProductsData as ProductPickerProduct[];

const productGridRows = productsDatabase.map((p, index) => {
  const category = String((p as any).category ?? "Outerwear");
  const isDeleted = index >= 960;
  return {
    id: `prd-${p.productId}`,
    productId: p.productId,
    title: p.title,
    brand: p.brand,
    sku: p.sku,
    category,
    price: p.price ?? p.variants?.[0]?.price ?? 0,
    productDetails: {
      title: p.title,
      brand: p.brand,
      sku: p.sku,
      category,
      images: (p.images ?? []).map((img) => ({ url: img.url, label: img.label })),
    },
    taxCategory: index % 4 === 0 ? "Reduced rate" : "Standard",
    isDeleted,
    tags: [
      { label: "Requires shipping", color: "#087d70" },
      ...(index % 5 === 0 ? [{ label: "Fragile", color: "#b7791f" }] : []),
      ...(isDeleted ? [{ label: "Deleted", color: "#be123c" }] : []),
    ],
    orderWarrantyReturns: {
      chips: [{ label: `Min · ${1 + (index % 3)}`, tone: "slate" as const }, { label: `Max · ${24 + (index % 20)}`, tone: "slate" as const }],
      policies: [
        { label: "Warranty", title: "Warranty information", tone: "green" as const, html: "<p>One year coverage for manufacturing defects.</p>" },
        { label: "Return policy · 30 days", title: "Return policy", tone: "amber" as const, html: "<p>Returns accepted within 30 days.</p>" },
      ],
    },
    createdByUserInfo: {
      firstName: ["Sofia", "Jordan", "Avery", "Maya", "Luca"][index % 5],
      lastName: ["Bennett", "Rivera", "Chen", "Patel", "Martin"][index % 5],
      email: "catalog@simplishelf.com",
      avatarUrl: "/avatars/sofia-bennett.svg",
    },
    createdAt: new Date(Date.UTC(2026, 8, 1 + (index % 28), 14)).toISOString(),
    variants: p.variants ?? [],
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

/** Replicates server-side search API call (1,000 products dataset in JSON). */
export async function searchProductsServerApi(
  query: string,
  options?: { page?: number; limit?: number; category?: string },
): Promise<ServerSearchResponse> {
  const page = Math.max(1, Number(options?.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(options?.limit) || 24));
  const category = options?.category ? String(options.category).toLowerCase() : undefined;
  const normalizedQuery = String(query || "").trim().toLowerCase();

  await new Promise((resolve) => setTimeout(resolve, 650));

  let matched = productsDatabase;
  if (category && category !== "all") {
    matched = matched.filter((p: any) => String(p.category || "").toLowerCase() === category);
  }
  if (normalizedQuery) {
    matched = matched.filter((product) => {
      const variantSkus = Array.isArray(product.variants) ? product.variants.map((v) => v?.sku) : [];
      const variantLabels = Array.isArray(product.variants)
        ? product.variants.flatMap((v) => [v?.sizeLabel, v?.colorLabel, v?.packagingLabel])
        : [];
      return [product.title, product.brand, product.sku, (product as any).category, ...variantSkus, ...variantLabels]
        .some((val) => String(val ?? "").toLowerCase().includes(normalizedQuery));
    });
  }

  const offset = (page - 1) * limit;
  return {
    products: matched.slice(offset, offset + limit),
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

  const matched = productsDatabase.filter((p) =>
    p.title.toLowerCase().includes(normalized) ||
    (p.brand && p.brand.toLowerCase().includes(normalized)) ||
    (p.sku && p.sku.toLowerCase().includes(normalized)),
  );

  const querySet = new Set<string>();
  const categorySet = new Set<string>();
  matched.forEach((p) => {
    querySet.add(p.title);
    if ((p as any).category) categorySet.add((p as any).category);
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
      category: (p as any).category,
    })),
    categories: Array.from(categorySet).slice(0, 3),
  };
}
