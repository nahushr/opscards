import type { ComponentDoc } from "../../../types";

export const productStockLocationListApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-inventory-by-location",
  name: "ProductStockLocationList",
  description: "Scrollable pickup-location inventory card (with `disabledBgCard` option to render cardless when embedded) displaying product counts, optional package counts in a dual chip, and an optional tabbed Products & Packages inventory modal on chip click.",
  tags: ["Fulfillment", "Locations", "Inventory", "Stock", "Modal"],
  props: [
    { name: "locations", type: "readonly ProductStockLocation[]", required: true, description: "Array of location rows (`id?: number | string`, `name: string`, `quantity?: number | null`, `packageQuantity?: number | null`)." },
    { name: "labels", type: "Partial<ProductStockLocationListLabels>", required: false, description: "Optional overrides for visible/accessible captions, pluralization units, and summary templates." },
    { name: "title", type: "string", required: false, description: "Optional heading displayed beside the inventory totals (defaults to `labels.title`)." },
    { name: "showTitle / showSummary / showQuantity", type: "boolean", required: false, default: "true", description: "Controls visibility of the header title, summary badge, and stock chips." },
    { name: "chipColor", type: "string", required: false, description: "Override color for count chips (defaults to `#18815b` for products and `#7c3aed` for packages)." },
    { name: "maxHeight", type: "number", required: false, default: "116", description: "Maximum visible list height in pixels before scrolling." },
    { name: "inventoryDialog", type: "PickupLocationInventoryDialogOptions", required: false, description: "Configures the tabbed Products & Packages inventory modal opened when clicking a location chip." },
    { name: "onLocationCountsClick", type: "(location: ProductStockLocation) => void", required: false, description: "Optional callback fired when a location's inventory chip is clicked." },
    { name: "disabledBgCard", type: "boolean", required: false, default: "false", description: "Hides the outer white background card frame (used when embedded inside cards or grid cells)." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` (`data-testid` and `data-test-id`)." },
  ],
  dataSchema: {
    name: "ProductStockLocationListProps",
    description: "Complete prop, nested location, label, and inventory modal interfaces down to primitive types.",
    typescriptInterface: `export interface ProductStockLocation {
  id?: number | string;
  name: string;
  quantity?: number | null;
  packageQuantity?: number | null;
}

export interface ProductStockLocationListLabels {
  title: string;
  locationSingular: string;
  locationPlural: string;
  productSingular: string;
  productPlural: string;
  packageSingular: string;
  packagePlural: string;
  productsLabel: string;
  packagesLabel: string;
  unavailableProductSummary: string;
  incompletePackageSummary: string;
  unknownCount: string;
  emptyText: string;
  summarySeparator: string;
  inventoryAriaLabel: string;
  dualCountAtLocationAriaLabel: string;
  productCountAtLocationAriaLabel: string;
  unavailableProductCountAtLocationAriaLabel: string;
  packageCountAtLocationAriaLabel: string;
}

export interface PickupLocationInventoryDialogLabels {
  titleTemplate: string;
  tabsAriaLabel: string;
  productsTab: string;
  packagesTab: string;
  closeButtonLabel: string;
}

export interface PickupLocationInventoryDialogOptions {
  labels: PickupLocationInventoryDialogLabels;
  productGrid: PickupLocationInventoryProductGridOptions;
  packageGrid: PickupLocationInventoryPackageGridOptions;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl";
  dataTestId?: string;
}

export interface ProductStockLocationListProps extends OpsBaseComponentProps {
  locations: readonly ProductStockLocation[];
  labels?: Partial<ProductStockLocationListLabels>;
  title?: string;
  showTitle?: boolean;
  chipColor?: string;
  maxHeight?: number;
  showSummary?: boolean;
  showQuantity?: boolean;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  onLocationCountsClick?: (location: ProductStockLocation) => void;
  disabledBgCard?: boolean;
}`,
    fields: [
      { name: "locations[].id / name / quantity / packageQuantity", type: "number | string / string / number | null", required: false, description: "Location identifier, display name, product quantity, and package quantity." },
      { name: "inventoryDialog", type: "PickupLocationInventoryDialogOptions", required: false, description: "Tabbed Products & Packages grid modal configuration." },
      { name: "disabledBgCard", type: "boolean", required: false, default: "false", description: "Removes outer white card frame when true." },
    ],
  },
};
