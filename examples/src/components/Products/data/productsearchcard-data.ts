import type { ProductPickerCardLabels, ProductPickerProduct, ProductSearchCardLabels } from "@simplishelf/opscards";
import { fetchProducts } from "../../../services";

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
      packagingLabel: variant.packagingLabel,
      price: variant.price,
      availableQuantity: variant.availableQuantity,
    })),
  }));
}

export const sampleProductSearchInitialProducts: ProductPickerProduct[] = getSampleProductSearchInitialProducts();

export const productSearchCardTestId = "product-search-card";
