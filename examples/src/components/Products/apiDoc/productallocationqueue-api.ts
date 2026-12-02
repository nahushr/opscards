import type { ComponentDoc } from "../../../types";

export const productAllocationQueueApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-allocation-queue",
  name: "ProductAllocationQueue",
  description: "Searchable fulfillment product queue extending OpsBaseComponentProps with local/server filtering, compact product identity, and placement progress.",
  tags: ["Fulfillment", "Product Search", "Allocation", "Placement Progress"],
  props: [
    { name: "items / fetchItems", type: "readonly ProductAllocationQueueItem[] / async loader", required: false, description: "Static product lines or async server-side loader called on mount and debounced search." },
    { name: "initialLimit", type: "number", required: false, default: "25", description: "Number of products requested from fetchItems initially and per search." },
    { name: "selectedProductId / defaultSelectedProductId / onSelectProduct", type: "string | number / callback", required: false, description: "Controlled or uncontrolled active selection and row-click handler." },
    { name: "searchValue / onSearchChange / filterMode", type: "string / callback / 'local' | 'server'", required: false, description: "Controlled search query and filtering mode." },
    { name: "loading", type: "boolean", required: false, default: "false", description: "Shows a progress indicator inside the product list while server results load." },
    { name: "labels / imageGalleryLabels", type: "ProductAllocationQueueLabels / ProductImageGalleryLabels", required: true, description: "Queue copy and optional gallery labels forwarded to each row." },
    { name: "maxListHeight", type: "number | string", required: false, default: "520", description: "Maximum height of the scrollable product list." },
    { name: "chips", type: "readonly OpsChipSpec[]", required: false, description: "Optional custom header chips." },
    { name: "rootRef", type: "Ref<HTMLElement>", required: false, description: "Ref attached to the outer queue container." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, default: 'testId: "product-allocation-queue"', description: "Standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// OpsBaseComponentProps, CatalogItemSummary (aliased as GridProductDetailsData), OpsChipSpec

export interface ProductAllocationQueueItem {
  id: string | number;
  product: CatalogItemSummary;
  quantity: number;
  placedQuantity?: number;
  packageCount?: number;
}

export interface ProductAllocationQueueProps extends OpsBaseComponentProps {
  items?: readonly ProductAllocationQueueItem[];
  fetchItems?: (params: { query: string; limit: number; offset?: number }) => Promise<
    | readonly ProductAllocationQueueItem[]
    | { items: readonly ProductAllocationQueueItem[]; total?: number }
  >;
  initialLimit?: number;
  defaultSelectedProductId?: string | number;
  selectedProductId?: string | number;
  onSelectProduct?: (item: ProductAllocationQueueItem) => void;
  imageGalleryLabels?: ProductImageGalleryLabels;
  rootRef?: Ref<HTMLElement>;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  filterMode?: "local" | "server";
  loading?: boolean;
  labels: ProductAllocationQueueLabels;
  maxListHeight?: number | string;
  chips?: readonly OpsChipSpec[];
}`,
  },
};
