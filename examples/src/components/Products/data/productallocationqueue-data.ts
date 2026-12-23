import type {
  ProductAllocationQueueFetchParams,
  ProductAllocationQueueFetchResult,
  ProductAllocationQueueItem,
  ProductAllocationQueueLabels,
  ProductAllocationQueueProps,
  ProductPickerProduct,
} from "@simplishelf/opscards";
import { fetchProducts, searchProductsServerApi } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

function productToAllocationItem(product: ProductPickerProduct): ProductAllocationQueueItem {
  const variant = product.variants[0];
  return {
    id: product.productId,
    testId: `product-allocation-queue-item-${product.productId}`,
    product: {
      productId: product.productId,
      title: product.title,
      brand: product.brand,
      sku: variant?.sku ?? product.sku,
      sizeLabel: variant?.sizeLabel,
      colorLabel: variant?.colorLabel,
      color: variant?.color,
      images: product.images,
    },
    quantity: Number(variant?.availableQuantity ?? 0),
    placedQuantity: 0,
  };
}

/** Maps catalog stock from the mock product service into unplaced queue entries. */
function getSampleProductAllocationQueue(): ProductAllocationQueueItem[] {
  return fetchProducts({ start: 0, end: 25 }).map(productToAllocationItem);
}

export const sampleProductAllocationQueue: ProductAllocationQueueItem[] = getSampleProductAllocationQueue();

/** Server-side product search used to browse stock awaiting placement. */
export async function fetchAllocationQueueItems({
  query,
  limit,
  offset = 0,
}: ProductAllocationQueueFetchParams): Promise<ProductAllocationQueueFetchResult> {
  const page = Math.floor(offset / Math.max(1, limit)) + 1;
  const res = await searchProductsServerApi(query, { page, limit });
  return {
    items: res.products.map(productToAllocationItem),
    total: res.total,
  };
}

export const sampleProductAllocationQueueLabels: ProductAllocationQueueLabels = {
  queueAriaLabel: "Product allocation queue",
  title: "Products",
  searchPlaceholder: "Search 1,000 products by title, brand, or SKU",
  searchAriaLabel: "Search by product or SKU",
  searchButton: "Search",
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

export const productAllocationQueueProps: ProductAllocationQueueProps = {
  fetchItems: fetchAllocationQueueItems,
  initialLimit: 25,
  filterMode: "server",
  defaultSelectedProductId: sampleProductAllocationQueue[0]?.id,
  labels: sampleProductAllocationQueueLabels,
  onSelectProduct: (item) =>
    logToShowcaseConsole(`[ProductAllocationQueue] selectProduct: ${item.id} (${item.product.title})`),
  maxListHeight: 360,
  testId: productAllocationQueueTestId,
};
