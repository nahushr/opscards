import type { ComponentDoc } from "../../../types";

export const productAllocationQueueApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-allocation-queue",
  name: "ProductAllocationQueue",
  description: "Searchable fulfillment product queue with local or caller-controlled server filtering, an in-list loading state, compact product identity, and placement progress.",
  tags: ["Fulfillment", "Product Search", "Allocation", "Placement Progress"],
  props: [
    { name: "items", type: "ProductAllocationQueueItem[]", required: true, description: "Product lines with identity, requested quantity, placed quantity, and package count." },
    { name: "onSelectProduct", type: "(item: ProductAllocationQueueItem) => void", required: true, description: "Called with the complete product item on every card click or Enter selection." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Complete image fallback, thumbnail, modal, and accessible copy used by each row." },
    { name: "selectedProductId", type: "string | number", required: false, description: "ID of the currently selected product line." },
    { name: "filterMode", type: '"local" | "server"', required: false, default: '"local"', description: "Local filters in the browser; server displays parent-supplied results." },
    { name: "searchValue / onSearchChange", type: "string / (value: string) => void", required: false, description: "Controlled query and change callback." },
    { name: "loading", type: "boolean", required: false, default: "false", description: "Shows a progress indicator inside the product list while server results load." },
    { name: "labels", type: "ProductAllocationQueueLabels", required: true, description: "Visible and accessible queue copy." },
    { name: "maxListHeight", type: "number | string", required: false, default: "520", description: "Maximum height of the scrollable product list." },
    { name: "chips", type: "OpsChipConfig[]", required: false, description: "Optional custom OpsCard chips rendered in the queue header." },
    { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Receives search, filter, and product selection events." },
  ],
  dataSchema: {
    name: "ProductAllocationQueueProps",
    description: "JSON-compatible product queue data plus required caller-supplied localized visible and accessible labels.",
    typescriptInterface: `export interface ProductAllocationQueueItem {
  id: string | number;
  product: GridProductDetailsData;
  quantity: number;
  placedQuantity?: number;
  packageCount?: number;
}

export interface ProductAllocationQueueProps {
  items: readonly ProductAllocationQueueItem[];
  labels: ProductAllocationQueueLabels;
  imageGalleryLabels: ProductImageGalleryLabels;
  selectedProductId?: string | number;
  filterMode?: "local" | "server";
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  loading?: boolean;
  onSelectProduct: (item: ProductAllocationQueueItem) => void;
  maxListHeight?: number | string;
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
}`,
    fields: [
      { name: "items[].id / product", type: "string | number / GridProductDetailsData", required: true, description: "Unique line ID and compact product identity." },
      { name: "items[].quantity / placedQuantity / packageCount", type: "number", required: true, description: "Requested, placed, and assigned package quantities." },
      { name: "labels", type: "ProductAllocationQueueLabels", required: true, description: "Queue header, search placeholder, status labels, and result count templates." },
    ],
  },
};
