import type {
  ProductAllocationQueueFetchParams,
  ProductAllocationQueueFetchResult,
  ProductAllocationQueueItem,
  ProductAllocationQueueLabels,
} from "@simplishelf/opscards";
import { fetchProducts, searchProductsServerApi } from "../../../services";

/** Fetches product allocation queue items from mockProductService (serverProducts.json). */
function getSampleProductAllocationQueue(): ProductAllocationQueueItem[] {
  return fetchProducts({ start: 0, end: 25 }).map((product, index) => {
    const variant = product.variants[0];
    const quantity = 2 + (index % 6);
    const placedQuantity = index % 3 === 0 ? quantity : index % 4 === 0 ? 1 : 0;
    return {
      id: `alloc-${product.productId}`,
      product: {
        productId: product.productId,
        title: product.title,
        brand: product.brand,
        sku: variant?.sku ?? product.sku,
        sizeLabel: variant?.sizeLabel ?? "Standard",
        colorLabel: variant?.colorLabel ?? "Default",
        color: variant?.color ?? "#374151",
        packagingLabel: variant?.packageType ?? variant?.packagingLabel ?? "Standard Carton",
        images: product.images,
      },
      quantity,
      placedQuantity,
      packageCount: placedQuantity > 0 ? Math.max(1, Math.ceil(placedQuantity / 2)) : 0,
    };
  });
}

export const sampleProductAllocationQueue: ProductAllocationQueueItem[] = getSampleProductAllocationQueue();

/** Server-side search loader across all 1,000 products for ProductAllocationQueue. */
export async function fetchAllocationQueueItems({
  query,
  limit,
  offset = 0,
}: ProductAllocationQueueFetchParams): Promise<ProductAllocationQueueFetchResult> {
  const page = Math.floor(offset / Math.max(1, limit)) + 1;
  const res = await searchProductsServerApi(query, { page, limit });
  const items: ProductAllocationQueueItem[] = res.products.map((product, index) => {
    const variant = product.variants[0];
    const quantity = 2 + ((offset + index) % 6);
    const placedQuantity = (offset + index) % 3 === 0 ? quantity : (offset + index) % 4 === 0 ? 1 : 0;
    return {
      id: `alloc-${product.productId}`,
      testId: `product-allocation-queue-item-${product.productId}`,
      product: {
        productId: product.productId,
        title: product.title,
        brand: product.brand,
        sku: variant?.sku ?? product.sku,
        sizeLabel: variant?.sizeLabel ?? "Standard",
        colorLabel: variant?.colorLabel ?? "Default",
        color: variant?.color ?? "#374151",
        packagingLabel: variant?.packageType ?? variant?.packagingLabel ?? "Standard Carton",
        images: product.images,
      },
      quantity,
      placedQuantity,
      packageCount: placedQuantity > 0 ? Math.max(1, Math.ceil(placedQuantity / 2)) : 0,
    };
  });
  return { items, total: res.total };
}

export const sampleProductAllocationQueueLabels: ProductAllocationQueueLabels = {
  queueAriaLabel: "Product allocation queue",
  title: "Products",
  searchPlaceholder: "Search 1,000 products by title, brand, or SKU",
  searchAriaLabel: "Search by product or SKU",
  loadingAriaLabel: "Loading products",
  loadingText: "Loading products…",
  updatingResults: "Updating results…",
  noServerResults: "No products returned.",
  noSearchMatches: "No products match your search.",
  noProducts: "No products to allocate.",
  placedStatus: "Placed",
  partialStatus: "Partial",
  needsReviewStatus: "Needs review",
  packageSingular: "package",
  packagePlural: "packages",
  singlePackageTemplate: " · {count} {package}",
  multiplePackagesTemplate: " across {count} {package}",
  placementTemplate: "{placed} / {quantity} placed{packageSummary} · {status}",
  resultsTemplate: "{count} results",
  matchingTemplate: "{count} matching of {total} products",
  productsTemplate: "{count} products",
  showMoreProducts: "Show more products",
  loadingMoreProducts: "Loading more products…",
};

export const productAllocationQueueTestId = "product-allocation-queue";
