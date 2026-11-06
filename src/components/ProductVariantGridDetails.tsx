import { memo, useMemo, useState } from "react";
import {
  SuperDataGrid,
  type SuperDataGridBadgeColor,
  type SuperDataGridPickupStockValue,
  type SuperDataGridProps,
  type SuperDataGridRow,
} from "@simplishelf/super-data-grid";
import {
  PickupLocationCard,
  type PickupLocationCardData,
} from "./PickupLocationCard";

export interface ProductVariantGridInfo {
  productVariantId?: number;
  productId?: number;
  sizeLabel?: string;
  descriptionHtml?: string;
  notes?: string;
  colorLabel?: string;
  color?: string;
  certificate?: string;
  sku?: string;
  hsCode?: string;
  expiryDate?: string;
  dateOfManufacture?: string;
  condition?: string;
  countryOfManufacture?: string;
  model?: string;
  itemModified?: boolean;
  isAlcohol?: boolean;
  isHazardous?: boolean;
  upc?: string;
  modificationHtml?: string;
  price?: number;
  currency?: string;
  discount?: number;
  isDiscountPercent?: boolean;
  length?: number;
  breadth?: number;
  height?: number;
  weightKgs?: number;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
  images?: Record<string, string>;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: PickupLocationCardData[];
}

export interface ProductData {
  productId?: number;
  product?: {
    productId?: number;
    variants?: ProductVariantGridInfo[];
  };
  variants?: ProductVariantGridInfo[];
}

export interface ProductVariantGridDetailsProps {
  product: ProductData;
  pickupLocationId?: number;
  showZeroWhenUnmapped?: boolean;
  bleedLeft?: boolean;
  quantityVisible?: boolean;
  quantityEditable?: boolean;
  columnVisibilityModel?: Record<string, boolean>;
  getQuantity?: (productId: number, productVariantId: number) => number | undefined;
  onQuantityChange?: (productId: number, productVariantId: number, quantity: number) => void;
  formatDate?: (value?: string, format?: string, timezone?: string) => string;
  getConditionColor?: (condition: string) => SuperDataGridBadgeColor;
  getConditionLabel?: (condition: string) => string;
}

interface VariantGridRow extends SuperDataGridRow {
  id: string;
  productVariantId?: number;
  specifications: Record<string, string>;
  pricing: {
    listPrice?: number;
    discount?: number;
    isDiscountPercent: boolean;
    currentPrice?: number;
    currency: string;
  };
  pickupStock: SuperDataGridPickupStockValue;
  availability: Record<string, string>;
  locationQuantity?: number;
  compliance: Array<{
    label: string;
    color: SuperDataGridBadgeColor;
  }>;
}

const COLUMNS = [
  "specifications",
  "pricing",
  "pickupStock",
  "availability",
  "compliance",
] as const;

const displayValue = (value: unknown): string =>
  value === null || value === undefined || value === "" ? "—" : String(value);

const getVariants = (product: ProductData): ProductVariantGridInfo[] =>
  product.variants ?? product.product?.variants ?? [];

const HEX_COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

const normalizeHexColor = (value?: string): string | undefined => {
  const normalized = value?.trim();
  return normalized && HEX_COLOR_PATTERN.test(normalized)
    ? normalized.toUpperCase()
    : undefined;
};

const getStableFallbackColor = (value: string): string => {
  let hash = 2166136261;

  for (const character of value) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }

  return `#${[16, 8, 0]
    .map((shift) => ((hash >>> shift) & 0xff).toString(16).padStart(2, "0"))
    .join("")}`.toUpperCase();
};

const getVariantColorHex = (
  color?: string,
  colorLabel?: string,
): string | undefined => {
  const directHex = normalizeHexColor(color);
  if (directHex) return directHex;

  const fallbackSource = color?.trim() || colorLabel?.trim();
  return fallbackSource ? getStableFallbackColor(fallbackSource) : undefined;
};

const getLocationId = (location: unknown): number | undefined => {
  if (typeof location !== "object" || location === null) return undefined;
  const record = location as {
    pickupLocation?: { pickupLocationId?: number };
    pickupLocationId?: number;
  };
  return record.pickupLocation?.pickupLocationId ?? record.pickupLocationId;
};

const getVariantQuantityAtLocation = (
  variant: ProductVariantGridInfo,
  pickupLocationId: number,
): number | undefined => {
  const mappedQuantity = variant.pickupLocationQuantities?.[pickupLocationId];
  if (mappedQuantity != null) return Number(mappedQuantity);

  const location = variant.pickupLocations?.find(
    (item) => getLocationId(item) === pickupLocationId,
  );
  return location?.availableStock == null
    ? undefined
    : Number(location.availableStock);
};

const getVariantPickupLocations = (
  variant: ProductVariantGridInfo,
): PickupLocationCardData[] => {
  const quantities = variant.pickupLocationQuantities ?? {};
  const locations = variant.pickupLocations ?? [];

  if (locations.length > 0) {
    return locations.map((location) => {
      const locationId = getLocationId(location);
      const quantity = locationId == null ? undefined : quantities[locationId];
      return quantity == null
        ? location
        : { ...location, availableStock: Number(quantity) };
    });
  }

  return Object.entries(quantities).map(([locationId, quantity]) => ({
    pickupLocationId: Number(locationId),
    locationName: `Location ${locationId}`,
    availableStock: Number(quantity),
  }));
};

const getLocationAddress = (location: PickupLocationCardData): string => {
  const address = location.pickupLocation?.address ?? location.address;
  return [
    address?.streetAddress ?? location.streetAddress,
    address?.city ?? location.city,
    address?.state ?? location.state,
    address?.postalCode ?? location.postalCode,
  ]
    .filter((value): value is string => Boolean(value?.trim()))
    .join(", ");
};

const isPickupLocationCardData = (
  value: unknown,
): value is PickupLocationCardData =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const defaultFormatDate = (
  value?: string,
  _format = "do MMM yyyy, HH:mm",
  timezone?: string,
): string => {
  if (!value) return "—";
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    const formatted = d.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return timezone ? `${formatted} (${timezone})` : formatted;
  } catch {
    return value;
  }
};

const DEFAULT_CONDITION_LABELS: Record<string, string> = {
  NEW_WITH_TAGS: "New with Tags",
  NEW_WITHOUT_TAGS: "New without Tags",
  NEW_WITH_DEFECTS: "New with Defects",
  PRE_OWNED: "Pre-Owned",
  PRE_OWNED_WITH_DEFECTS: "Pre-Owned with Defects",
};

const DEFAULT_CONDITION_COLORS: Record<string, SuperDataGridBadgeColor> = {
  NEW_WITH_TAGS: "success",
  NEW_WITHOUT_TAGS: "info",
  NEW_WITH_DEFECTS: "warning",
  PRE_OWNED: "purple",
  PRE_OWNED_WITH_DEFECTS: "error",
};

const defaultGetConditionColor = (condition: string): SuperDataGridBadgeColor =>
  DEFAULT_CONDITION_COLORS[condition] ?? "slate";

const defaultGetConditionLabel = (condition: string): string =>
  DEFAULT_CONDITION_LABELS[condition] ?? condition;

const getPricing = (variant: ProductVariantGridInfo): VariantGridRow["pricing"] => {
  const price = variant.price;
  if (price == null || !Number.isFinite(price)) {
    return {
      currency: variant.currency ?? "USD",
      isDiscountPercent: variant.isDiscountPercent === true,
    };
  }

  const discount = Math.max(0, variant.discount ?? 0);
  const discountAmount = variant.isDiscountPercent
    ? (price * Math.min(discount, 100)) / 100
    : Math.min(discount, price);

  return {
    listPrice: price,
    discount: variant.discount,
    isDiscountPercent: variant.isDiscountPercent === true,
    currentPrice: Math.max(0, price - discountAmount),
    currency: variant.currency ?? "USD",
  };
};

const getVariantGridRow = (
  variant: ProductVariantGridInfo,
  index: number,
  productId: number,
  getQuantity?: ProductVariantGridDetailsProps["getQuantity"],
  pickupLocationId?: number,
  showZeroWhenUnmapped = false,
  formatDate = defaultFormatDate,
  getConditionColor = defaultGetConditionColor,
  getConditionLabel = defaultGetConditionLabel,
): VariantGridRow => {
  const locations = getVariantPickupLocations(variant);
  const totalStock = locations.reduce(
    (total, location) => total + Number(location.availableStock ?? 0),
    0,
  );
  const colorHex = getVariantColorHex(variant.color, variant.colorLabel);
  const dimensions =
    variant.length == null && variant.breadth == null && variant.height == null
      ? "—"
      : `${variant.length ?? "—"} × ${variant.breadth ?? "—"} × ${variant.height ?? "—"} cm`;
  const pickupStock: VariantGridRow["pickupStock"] = {
    totalUnits: totalStock,
    locations: locations.map((location, locationIndex) => {
      const name =
        location.addressNickName ??
        location.pickupLocation?.addressNickName ??
        location.locationName ??
        `Location ${locationIndex + 1}`;
      const quantity = Number(location.availableStock ?? 0);
      const address = getLocationAddress(location);
      return {
        id: getLocationId(location) ?? locationIndex,
        name,
        quantity,
        address,
        metadata: location,
      };
    }),
  };
  const compliance: VariantGridRow["compliance"] = [];

  if (variant.condition) {
    compliance.push({
      label: getConditionLabel(variant.condition),
      color: getConditionColor(variant.condition),
    });
  }
  if (variant.itemModified) {
    compliance.push({ label: "Modified", color: "warning" });
  }

  return {
    id: String(variant.productVariantId ?? `variant-${index}`),
    productVariantId: variant.productVariantId,
    specifications: {
      sku: displayValue(variant.sku),
      certificate: displayValue(variant.certificate),
      hsCode: displayValue(variant.hsCode),
      dimensions,
      weight: variant.weightKgs == null ? "—" : `${variant.weightKgs} kg`,
      colorValue: colorHex ?? "—",
      country: displayValue(variant.countryOfManufacture),
      modelUpc: `${displayValue(variant.model)} / ${displayValue(variant.upc)}`,
    },
    pricing: getPricing(variant),
    pickupStock,
    availability: {
      available: formatDate(
        variant.itemAvailableFrom,
        "do MMM yyyy, HH:mm",
        variant.itemAvailableFromTimezone,
      ),
      expiry: formatDate(variant.expiryDate, "do MMM yyyy"),
    },
    locationQuantity:
      variant.productVariantId == null
        ? undefined
        : getQuantity?.(productId, variant.productVariantId) ??
          (pickupLocationId == null
            ? undefined
            : getVariantQuantityAtLocation(variant, pickupLocationId) ??
              (showZeroWhenUnmapped ? 0 : undefined)),
    compliance,
  };
};

const COLUMN_CONFIGURATION: NonNullable<
  SuperDataGridProps<VariantGridRow>["columnConfiguration"]
> = {
  specifications: {
    headerName: "Specifications",
    flex: 2,
    minWidth: 600,
    sortable: false,
  },
  pricing: {
    headerName: "Pricing",
    flex: 1.05,
    minWidth: 280,
    sortable: false,
  },
  pickupStock: {
    headerName: "Pickup stock",
    flex: 0.95,
    minWidth: 190,
    sortable: false,
  },
  availability: {
    headerName: "Availability",
    flex: 1.05,
    minWidth: 280,
    sortable: false,
  },
  compliance: {
    headerName: "Compliance",
    flex: 0.85,
    minWidth: 180,
    sortable: false,
  },
};

const COLUMN_TYPES: NonNullable<
  SuperDataGridProps<VariantGridRow>["columnTypes"]
> = {
  specifications: "metricList",
  pricing: "metricList",
  pickupStock: "pickupStock",
  availability: "metricList",
  compliance: "badgeList",
};

const COLUMN_OPTIONS: NonNullable<
  SuperDataGridProps<VariantGridRow>["columnOptions"]
> = {
  specifications: {
    metricList: {
      columns: 4,
      appearance: "specificationSheet",
      fields: [
        { field: "sku", label: "SKU" },
        { field: "certificate", label: "Certificate" },
        { field: "hsCode", label: "HS code" },
        { field: "dimensions", label: "Dimensions" },
        { field: "weight", label: "Weight" },
        { field: "colorValue", label: "Color value", format: "color" },
        { field: "country", label: "Country", format: "country" },
        { field: "modelUpc", label: "Model / UPC" },
      ],
    },
  },
  pricing: {
    metricList: {
      columns: 1,
      appearance: "pricingSummary",
      fields: [
        {
          field: "listPrice",
          label: "List price",
          format: "currency",
          currencyField: "currency",
        },
        {
          field: "discount",
          label: "Discount",
          format: "currencyOrPercent",
          currencyField: "currency",
          percentField: "isDiscountPercent",
        },
        {
          field: "currentPrice",
          label: "Current price",
          format: "currency",
          currencyField: "currency",
          tone: "success",
          fullWidth: true,
        },
      ],
    },
  },
  pickupStock: {
    pickupStock: {
      title: "Variant pickup stock",
      renderLocation: (location, index) =>
        isPickupLocationCardData(location.metadata) ? (
          <PickupLocationCard location={location.metadata} index={index} />
        ) : null,
    },
  },
  availability: {
    metricList: {
      columns: 1,
      appearance: "dateTimeline",
      fields: [
        { field: "available", label: "Available" },
        { field: "expiry", label: "Expiry" },
      ],
    },
  },
  compliance: {
    badgeList: { labelField: "label", maxItems: 4 },
  },
};

export const ProductVariantGridDetails = memo(({
  product,
  pickupLocationId,
  showZeroWhenUnmapped = false,
  bleedLeft = true,
  quantityVisible = false,
  quantityEditable = false,
  columnVisibilityModel,
  getQuantity,
  onQuantityChange,
  formatDate = defaultFormatDate,
  getConditionColor = defaultGetConditionColor,
  getConditionLabel = defaultGetConditionLabel,
}: ProductVariantGridDetailsProps): JSX.Element => {
  const [quantityRevision, setQuantityRevision] = useState(0);
  const productId = product.productId ?? product.product?.productId ?? 0;
  const variants = useMemo(() => getVariants(product), [product]);
  const data = useMemo(
    () =>
      variants.map((variant, index) =>
        getVariantGridRow(
          variant,
          index,
          productId,
          getQuantity,
          pickupLocationId,
          showZeroWhenUnmapped,
          formatDate,
          getConditionColor,
          getConditionLabel,
        ),
      ),
    [
      formatDate,
      getConditionColor,
      getConditionLabel,
      getQuantity,
      pickupLocationId,
      productId,
      quantityRevision,
      showZeroWhenUnmapped,
      variants,
    ],
  );
  const columns = useMemo(
    () => (quantityVisible ? ["locationQuantity", ...COLUMNS] : [...COLUMNS]),
    [quantityVisible],
  );
  const columnConfiguration = useMemo(
    () =>
      quantityVisible
        ? {
            ...COLUMN_CONFIGURATION,
            locationQuantity: {
              headerName: "Stock at location",
              flex: 0.95,
              minWidth: 220,
              sortable: false,
            },
          }
        : COLUMN_CONFIGURATION,
    [quantityVisible],
  );
  const columnTypes = useMemo(
    () =>
      quantityVisible && quantityEditable
        ? { ...COLUMN_TYPES, locationQuantity: "editableNumber" as const }
        : COLUMN_TYPES,
    [quantityEditable, quantityVisible],
  );
  const columnOptions = useMemo(
    () =>
      quantityVisible && quantityEditable
        ? {
            ...COLUMN_OPTIONS,
            locationQuantity: {
              editableNumber: {
                min: 0,
                placeholder: "Not stocked",
                showWhenEmpty: true,
                onChange: (quantity: number, row: Readonly<Record<string, unknown>>) => {
                  const productVariantId = Number(row.productVariantId);
                  if (!Number.isFinite(productVariantId) || productVariantId <= 0) return;
                  onQuantityChange?.(productId, productVariantId, quantity);
                  setQuantityRevision((revision) => revision + 1);
                },
              },
            },
          }
        : COLUMN_OPTIONS,
    [onQuantityChange, productId, quantityEditable, quantityVisible],
  );

  return (
    <SuperDataGrid<VariantGridRow>
      embedded
      embeddedBleedLeft={bleedLeft}
      data={data}
      columns={columns}
      columnConfiguration={columnConfiguration}
      columnTypes={columnTypes}
      columnOptions={columnOptions}
      columnVisibilityModel={columnVisibilityModel}
      getRowId={(row) => row.id}
      getRowHeight={() => "auto"}
      getEstimatedRowHeight={() => 172}
      density="comfortable"
      hideToolbar
      hideFooter
      hideViews
      hideIncludeDeleted
      hideBulkDelete
      checkboxSelection={false}
      pageSizeOptions={[Math.max(data.length, 1)]}
      filterFields={[]}
      filterFieldsMode="replace"
      minHeight={0}
      workspacePadding="none"
    />
  );
});

ProductVariantGridDetails.displayName = "ProductVariantGridDetails";

export default ProductVariantGridDetails;

