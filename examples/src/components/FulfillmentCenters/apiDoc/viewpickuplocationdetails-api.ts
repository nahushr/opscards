import type { ComponentDoc } from "../../../types";

export const viewPickupLocationDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-pickup-location-details",
  name: "ViewPickupLocationDetails",
  description: "Full-width read-only pickup location specifications, horizontal inventory summary, stocked products and packaging grids with read-only `GridLocationStockCell` (`Stock & last restocked`), operating notes, and Record activity.",
  tags: ["Fulfillment", "Locations", "Details", "Read-only", "AuditTrail"],
  props: [
    { name: "data", type: "ViewPickupLocationData", required: true, description: "Location specs, address, facility contacts, stocked products/packages, and audit details." },
    { name: "labels", type: "Partial<ViewPickupLocationLabels>", required: false, description: "Optional overrides for master card titles, captions, nested InventoryLocationCard labels, and audit copy." },
    { name: "icons", type: "ViewPickupLocationIcons", required: false, description: "Prop-driven icons for location, address, products, packages, notes, and audit cards." },
    { name: "productGrid / packageGrid", type: "ViewPickupLocationProductGridOptions / ViewPickupLocationPackageGridOptions", required: false, description: "Optional config for embedded ProductGrid and PackageGrid inventory sections." },
    { name: "disabledBgCard", type: "boolean", required: false, default: "false", description: "Hides outer white background card frames on master cards." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` forwarded to the full-width root and card sections." },
  ],
  dataSchema: {
    name: "ViewPickupLocationDetailsProps",
    description: "Complete fulfillment center read-only detail schema, nested product/package/address interfaces, and GridLocationStockCell props down to primitive types.",
    typescriptInterface: `export interface ViewPickupLocationProduct {
  sku: string;
  title: string;
  brand?: string;
  category?: string;
  variant?: string;
  quantity: number;
  lastRestockDate?: string;
  reorderPoint?: number;
  status?: string;
}

export interface ViewPickupLocationPackage {
  name: string;
  type: string;
  dimensions?: string;
  maxWeight?: number;
  capacity?: number;
  capacityUnit?: string;
  quantity: number;
  lastRestockDate?: string;
  unitPrice?: number;
  currency?: string;
}

export interface GridLocationStockCellProps {
  quantity?: number | null;
  lastRestockDate?: string | null;
  unitLabel?: string;
  lastRestockedLabel?: string;
  emptyText?: string;
  locale?: string;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

export interface ViewPickupLocationAddress {
  nickname?: string;
  addressNickName?: string;
  addressType?: string;
  isPrimary?: boolean;
  streetAddress?: string;
  street1?: string;
  streetAddress2?: string;
  street2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  countryCode?: string;
  nameOnAddress?: string;
  emailOnAddress?: string;
  phoneOnAddress?: string;
}

export interface ViewPickupLocationData {
  pickupLocationId?: number | string;
  locationName: string;
  status?: string;
  facilityType?: string;
  operatingCountries?: string[];
  country?: string;
  currency?: string;
  shipRocketPickupLocationId?: string;
  shippoAddressId?: string;
  address?: ViewPickupLocationAddress;
  addresses?: readonly ViewPickupLocationAddress[];
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string | number;
  inventory?: Partial<InventoryLocationCardData>;
  notes?: string;
  products?: readonly ViewPickupLocationProduct[];
  packages?: readonly ViewPickupLocationPackage[];
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
}

export interface ViewPickupLocationDetailsProps extends OpsBaseComponentProps {
  data: ViewPickupLocationData;
  labels?: Partial<ViewPickupLocationLabels>;
  icons?: ViewPickupLocationIcons;
  productGrid?: ViewPickupLocationProductGridOptions;
  packageGrid?: ViewPickupLocationPackageGridOptions;
  disabledBgCard?: boolean;
}`,
    fields: [
      { name: "data", type: "ViewPickupLocationData", required: true, description: "Facility specifications, address, inventory metrics, products, packages, notes, and audit trail." },
      { name: "data.products[] / data.packages[]", type: "ViewPickupLocationProduct[] / ViewPickupLocationPackage[]", required: false, description: "Stocked items with `quantity` and `lastRestockDate` rendered via `GridLocationStockCell`." },
      { name: "disabledBgCard", type: "boolean", required: false, default: "false", description: "Removes outer white card frames when true." },
    ],
  },
};
