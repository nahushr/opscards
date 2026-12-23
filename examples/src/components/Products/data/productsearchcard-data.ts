import type { ProductPickerCardLabels, ProductPickerProduct, ProductSearchCardLabels, ProductSearchCardProps } from "@simplishelf/opscards";
import { fetchPackages, fetchProducts, getProductSuggestionsApi, searchProductsServerApi } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const sampleProductSearchCategories: Array<{ id: string; label: string }> = [
  { id: "all", label: "All Categories" },
  ...Array.from(new Set(fetchProducts({ start: 0, end: 100 }).map((p) => p.category).filter(Boolean)))
    .slice(0, 5)
    .map((label) => ({ id: label.toLowerCase().replace(/[^a-z0-9]+/g, "-"), label })),
];

export const sampleProductSearchLabels: Partial<ProductSearchCardLabels> = {
  placeholder: "Search 1,000+ catalog products by SKU, title, or variant...",
  searchButton: "Search",
  clearButton: "Clear",
  noResultsTemplate: "No matching products for “{query}”. Try another SKU, brand, or category filter.",
};

export const sampleProductSearchPickerLabels: Partial<ProductPickerCardLabels> = {
  addToOrder: "Add to order",
  addedToOrder: "Added to order",
  packaging: "Packaging type",
};

/** Fetches initial search results from mockProductService (serverProducts1000.json). */
export function getSampleProductSearchInitialProducts(): ProductPickerProduct[] {
  return fetchProducts({ start: 0, end: 3 }).map((product) => ({
    productId: product.productId,
    title: product.title,
    brand: product.brand,
    currency: product.currency,
    sku: product.sku,
    price: product.price,
    discount: product.discount,
    isDiscountPercent: product.isDiscountPercent,
    images: product.images,
    variants: product.variants.map((variant) => ({
      productVariantId: variant.productVariantId,
      sku: variant.sku,
      sizeLabel: variant.sizeLabel,
      colorLabel: variant.colorLabel,
      color: variant.color,
      price: variant.price,
      availableQuantity: variant.availableQuantity,
    })),
  }));
}

export const sampleProductSearchInitialProducts: ProductPickerProduct[] = getSampleProductSearchInitialProducts();
export const sampleProductSearchPackagingOptions: ProductSearchCardProps["packagingOptions"] = [
  ...new Map(
    fetchPackages({ start: 0, end: 30 }).map((pack) => [
      pack.packageType,
      { value: pack.packageType, label: pack.packageName },
    ]),
  ).values(),
];

export const productSearchCardTestId = "product-search-card";

export const productSearchCardProps: ProductSearchCardProps = {
  testId: productSearchCardTestId,
  variant: "card",
  pageSize: 6,
  placeholder: "Search 1,000 products by title, brand, SKU, or category… (press Enter or click Search)",
  labels: sampleProductSearchLabels,
  packagingOptions: sampleProductSearchPackagingOptions,
  selectedProductLines: [],
  searchApi: async (query, options) => {
    logToShowcaseConsole(
      `[ProductSearchCard] searchApi query="${query}" page=${options?.page ?? 1} limit=${options?.limit ?? 6}`,
    );
    const response = await searchProductsServerApi(query, options);
    logToShowcaseConsole(
      `[ProductSearchCard] received ${response.products.length}/${response.total} matches in ${response.serverTimeMs}ms`,
    );
    return {
      products: response.products,
      total: response.total,
      serverTimeMs: response.serverTimeMs,
    };
  },
  suggestionsApi: async (query) => {
    logToShowcaseConsole(`[ProductSearchCard] suggestionsApi query="${query}"`);
    return getProductSuggestionsApi(query);
  },
  onAddProduct: (product, variantId, quantity, price) =>
    logToShowcaseConsole(
      `[ProductSearchCard] onAddProduct: ${product.title} (Variant #${variantId ?? "default"}, Qty: ${quantity}, Price: $${price})`,
    ),
};
