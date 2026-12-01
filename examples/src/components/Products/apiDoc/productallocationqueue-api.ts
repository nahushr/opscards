import type { ComponentDoc } from "../../../types";

export const productAllocationQueueApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-allocation-queue",
  name: "ProductAllocationQueue",
  description: "Searchable fulfillment product queue with local or caller-controlled server filtering, an in-list loading state, compact product identity, and placement progress.",
  tags: ["Fulfillment", "Product Search", "Allocation", "Placement Progress"],
  props: [
    { name: "fetchItems", type: "(params: { query: string; limit: number; offset?: number }) => Promise<{ items: ProductAllocationQueueItem[]; total?: number } | ProductAllocationQueueItem[]>", required: false, description: "Async server-side loader called on mount and debounced search changes." },
    { name: "initialLimit", type: "number", required: false, default: "25", description: "Number of products requested from fetchItems initially and per search." },
    { name: "items", type: "ProductAllocationQueueItem[]", required: false, description: "Static product lines when not using fetchItems." },
    { name: "onSelectProduct", type: "(item: ProductAllocationQueueItem) => void", required: false, description: "Called with the complete product item on every card click or Enter selection." },
    { name: "defaultSelectedProductId", type: "string | number", required: false, description: "Initial selected product line ID when selectedProductId is uncontrolled." },
    { name: "selectedProductId", type: "string | number", required: false, description: "Controlled ID of the currently selected product line." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: false, default: "DEFAULT_IMAGE_GALLERY_LABELS", description: "Optional image fallback, thumbnail, modal, and accessible copy used by each row." },
    { name: "filterMode", type: '"local" | "server"', required: false, default: '"server" (with fetchItems) / "local" (with items)', description: "Server mode relies on fetchItems or parent-supplied results; local mode filters items in the browser." },
    { name: "searchValue / onSearchChange", type: "string / (value: string) => void", required: false, description: "Controlled query and change callback." },
    { name: "loading", type: "boolean", required: false, default: "false", description: "Shows a progress indicator inside the product list while server results load." },
    { name: "labels", type: "ProductAllocationQueueLabels", required: true, description: "Visible and accessible queue copy." },
    { name: "maxListHeight", type: "number | string", required: false, default: "520", description: "Maximum height of the scrollable product list." },
    { name: "chips", type: "OpsChipConfig[]", required: false, description: "Optional custom OpsCard chips rendered in the queue header." },
    { name: "testId", type: "string", required: false, default: '"product-allocation-queue"', description: "Root test id forwarded to child search input, items list, loading indicator, product buttons, empty state, and footer." },
  ],
  dataSchema: {
    typescriptInterface: `export interface ProductAllocationQueueFetchParams {
  query: string;
  limit: number;
  offset?: number;
}

export type ProductAllocationQueueFetchResult =
  | readonly ProductAllocationQueueItem[]
  | { items: readonly ProductAllocationQueueItem[]; total?: number };

export interface ProductAllocationQueueItem {
  id: string | number;
  product: GridProductDetailsData;
  quantity: number;
  placedQuantity?: number;
  packageCount?: number;
  testId?: string;
}

export interface ProductAllocationQueueProps {
  items?: readonly ProductAllocationQueueItem[];
  fetchItems?: (params: ProductAllocationQueueFetchParams) => Promise<ProductAllocationQueueFetchResult>;
  initialLimit?: number;
  defaultSelectedProductId?: string | number;
  selectedProductId?: string | number;
  labels: ProductAllocationQueueLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  filterMode?: "local" | "server";
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  loading?: boolean;
  onSelectProduct?: (item: ProductAllocationQueueItem) => void;
  maxListHeight?: number | string;
  chips?: readonly OpsChipConfig[];
  testId?: string;
}

export interface GridProductDetailsData {
  productId?: number;
  title?: string | null;
  brand?: string | null;
  sku?: string | null;
  category?: string | null;
  categories?: readonly string[];
  sizeLabel?: string | null;
  colorLabel?: string | null;
  color?: string | null;
  packagingLabel?: string | null;
  packageType?: string | null;
  variantLabel?: string | null;
  images?: ProductGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
}

export interface ProductAllocationQueueLabels {
  queueAriaLabel: string;
  title: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  loadingAriaLabel: string;
  loadingText: string;
  updatingResults: string;
  noServerResults: string;
  noSearchMatches: string;
  noProducts: string;
  placedStatus: string;
  partialStatus: string;
  needsReviewStatus: string;
  packageSingular: string;
  packagePlural: string;
  singlePackageTemplate: string;
  multiplePackagesTemplate: string;
  placementTemplate: string;
  resultsTemplate: string;
  matchingTemplate: string;
  productsTemplate: string;
  showMoreProducts?: string;
  loadingMoreProducts?: string;
}

export interface ProductImageGalleryLabels extends OpsProductVariantModalLabels {
  galleryTitle: string;
  productFallbackLabel: string;
  productFallbackInitial: string;
  noImagesMessage: string;
  imageUnavailableTemplate: string;
  productImagesAriaTemplate: string;
  openGalleryAriaTemplate: string;
  closeGalleryAriaTemplate: string;
  previousImageAriaLabel: string;
  nextImageAriaLabel: string;
  thumbnailsAriaLabel: string;
  chooseImageAriaLabel: string;
  showImageAriaTemplate: string;
  imageAltTemplate: string;
  imageCountTemplate: string;
  imageCollectionCountTemplate: string;
  openGalleryLabel: string;
  openImageAriaTemplate: string;
  viewFullGalleryLabel: string;
  additionalImageTemplate: string;
  imageTypeLabels: Readonly<Record<string, string>>;
  keyboardNavigationHint?: string;
  variantGalleryTitleTemplate?: string;
  variantPhotoPickerLabel?: string;
}

export type ProductGalleryImageSource =
  | Readonly<Record<string, string>>
  | readonly (ProductGalleryImageInput | string)[];

export interface ProductGalleryVariantSource {
  id: string | number;
  label: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  colorHex?: string;
  packageType?: string;
  packageQuantity?: number;
  packageUnit?: string;
  sku?: string;
  upc?: string;
  price?: number;
  currency?: string;
  discount?: number;
  isDiscountPercent?: boolean;
  condition?: string;
  availableStock?: number;
  pickupLocations?: any[];
  weightKgs?: number;
  dimensions?: { length?: number; breadth?: number; height?: number; unit?: string };
  model?: string;
  countryOfManufacture?: string;
  certificate?: string;
  previewUrl?: string;
  image?: string;
  images?: ProductGalleryImageSource;
  fallbackLabel?: string;
  [key: string]: any;
}`,
  },
};
