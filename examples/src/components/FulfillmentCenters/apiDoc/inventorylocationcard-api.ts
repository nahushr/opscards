import type { ComponentDoc } from "../../../types";

export const inventoryLocationCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "inventory-location-card",
  name: "InventoryLocationCard",
  description: "Warehouse stock card with product and package reorder and maximum levels, restock dates, valuations, capacity, logistics metrics, and a reusable contact identity card. Choose from vertical or horizontal layouts.",
  tags: ["Inventory", "Warehouse", "Reorder Thresholds", "Throughput"],
  props: [
    { name: "data", type: "InventoryLocationCardData", required: true, description: "Location identity, region formats, product/package stocks, contacts, valuation, and throughput counts." },
    { name: "labels", type: "Partial<InventoryLocationCardLabels>", required: false, description: "Optional status, metric, threshold, capacity, and accessibility copy overrides." },
    { name: "layout", type: '"horizontal" | "vertical"', required: false, default: '"vertical"', description: "Choose vertical stacking or place location identity beside the product and package stock cards." },
    { name: "onClick / onHover", type: "(data: InventoryLocationCardData) => void", required: false, description: "Optional card interaction callbacks receiving the same data object." },
    { name: "className / style", type: "string / CSSProperties", required: false, description: "Root CSS class and inline styles." },
    { name: "testId", type: "string", required: false, description: "Root test ID prefix used for the stock card and descendants." },
    { name: "disabledBgCard", type: "boolean", required: false, default: "false", description: "Hides the outer white card frame." },
  ],
  dataSchema: {
    name: "InventoryLocationCardProps",
    description: "Expandable stock card contract, including required location name and on-hand product count, optional package metrics, callbacks, and every configurable label.",
    typescriptInterface: `export interface InventoryLocationCardProps {
  data: InventoryLocationCardData;
  labels?: Partial<InventoryLocationCardLabels>;
  layout?: "horizontal" | "vertical";
  onClick?: (data: InventoryLocationCardData) => void;
  onHover?: (data: InventoryLocationCardData) => void;
  className?: string;
  style?: CSSProperties;
  testId?: string;
  disabledBgCard?: boolean;
}

export interface InventoryLocationCardData extends RegionFormat {
  id?: string;
  name: string;
  code?: string;
  address?: string;
  city?: string;
  country?: string;
  onHand: number;
  reorderPoint?: number | null;
  criticalStockLevel?: number | null;
  maxStockLevel?: number | null;
  unitLabel?: string;
  restockDate?: string;
  contactName?: string;
  contactPhone?: string;
  contactPhoneHref?: string;
  contactCountryCode?: string;
  contactEmail?: string;
  inventoryValue?: number;
  currency?: string;
  status?: string | null;
  packageOnHand?: number;
  packageReorderPoint?: number | null;
  packageCriticalStockLevel?: number | null;
  packageMaxStockLevel?: number | null;
  packageUnitLabel?: string;
  packageInventoryValue?: number;
  packageStockValue?: number;
  packageRestockDate?: string;
  uniqueProductsCount?: number;
  uniqueProducts?: number;
  uniquePackagesCount?: number;
  uniquePackages?: number;
  ordersPendingPickup?: number;
  pendingPickupOrders?: number;
  pendingPickupCount?: number;
  ordersInTransit?: number;
  inTransitOrders?: number;
  inTransitCount?: number;
  returnsInTransit?: number;
  returnsInTransitCount?: number;
}

export interface InventoryLocationCardLabels {
  rootAriaLabelTemplate: string;
  interactiveHint: string;
  criticalStock: string;
  reorderSoon: string;
  healthyStock: string;
  missingValue: string;
  uniqueProductsTitleTemplate: string;
  uniquePackagesTitleTemplate: string;
  uniqueProductLabelTemplate: string;
  uniquePackageLabelTemplate: string;
  uniqueProductSingular: string;
  uniqueProductsPlural: string;
  uniquePackageSingular: string;
  uniquePackagesPlural: string;
  productsOnHand: string;
  productsInStock: string;
  productStockValue: string;
  packagesOnHand: string;
  packagesInStock: string;
  packageStockValue: string;
  storageCapacity: string;
  maximumSuffix: string;
  capacityValueTemplate: string;
  productCapacityAriaLabelTemplate: string;
  packageCapacityAriaLabelTemplate: string;
  reorderThreshold: string;
  maximumThreshold: string;
  productUnitSingular: string;
  productUnitPlural: string;
  packageUnitSingular: string;
  packageUnitPlural: string;
  thresholdTitleTemplate: string;
  lastRestockedTitleTemplate: string;
  restockedTemplate: string;
  ordersAndLogistics: string;
  pendingPickup: string;
  pendingPickupTitleTemplate: string;
  inTransit: string;
  inTransitTitleTemplate: string;
  returnsInTransit: string;
  returnsInTransitTitleTemplate: string;
}
`,
    fields: [
      { name: "data", type: "InventoryLocationCardData", required: true, description: "Expand to inspect each inventory, threshold, and logistics primitive." },
      { name: "labels", type: "Partial<InventoryLocationCardLabels>", required: false, description: "All label members are optional overrides." },
    ],
  },
};
