import { OpsText } from "../Primitives/typography";
import { memo, useMemo, useState } from "react";
import { TextFieldInput } from "../Primitives/inputs";
import type { PickupLocationCardData } from "../Shipping/PickupLocationCard";

export type ProductBadgeColor =
  | "default"
  | "primary"
  | "secondary"
  | "error"
  | "info"
  | "success"
  | "warning"
  | "slate"
  | "purple";

export type SuperDataGridBadgeColor = ProductBadgeColor;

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
  product?: ProductData;
  variants?: ProductVariantGridInfo[];
  pickupLocationId?: number;
  showZeroWhenUnmapped?: boolean;
  bleedLeft?: boolean;
  quantityVisible?: boolean;
  quantityEditable?: boolean;
  columnVisibilityModel?: Record<string, boolean>;
  getQuantity?: (productId: number, productVariantId: number) => number | undefined;
  onQuantityChange?: (productId: number, productVariantId: number, quantity: number) => void;
  formatDate?: (value?: string, format?: string, timezone?: string) => string;
  getConditionColor?: (condition: string) => ProductBadgeColor;
  getConditionLabel?: (condition: string) => string;
}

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

const DEFAULT_CONDITION_COLORS: Record<string, ProductBadgeColor> = {
  NEW_WITH_TAGS: "success",
  NEW_WITHOUT_TAGS: "info",
  NEW_WITH_DEFECTS: "warning",
  PRE_OWNED: "purple",
  PRE_OWNED_WITH_DEFECTS: "error",
};

const defaultGetConditionColor = (condition: string): ProductBadgeColor =>
  DEFAULT_CONDITION_COLORS[condition] ?? "slate";

const defaultGetConditionLabel = (condition: string): string =>
  DEFAULT_CONDITION_LABELS[condition] ?? condition;

const formatCurrency = (amount?: number, currency = "USD"): string => {
  if (amount == null || !Number.isFinite(amount)) return "—";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
};

const BADGE_COLOR_STYLES: Record<ProductBadgeColor, { bg: string; color: string; border: string }> = {
  default: { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1" },
  primary: { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
  secondary: { bg: "#fdf4ff", color: "#a21caf", border: "#f5d0fe" },
  error: { bg: "#fef2f2", color: "#b91c1c", border: "#fecaca" },
  info: { bg: "#f0f9ff", color: "#0369a1", border: "#bae6fd" },
  success: { bg: "#f0fdf4", color: "#15803d", border: "#bbf7d0" },
  warning: { bg: "#fffbeb", color: "#b45309", border: "#fde68a" },
  slate: { bg: "#f8fafc", color: "#334155", border: "#e2e8f0" },
  purple: { bg: "#faf5ff", color: "#7e22ce", border: "#e9d5ff" },
};

export const ProductVariantGridDetails = memo(({
  product,
  variants: variantsProp,
  pickupLocationId,
  showZeroWhenUnmapped = false,
  bleedLeft = true,
  quantityVisible = false,
  quantityEditable = false,
  columnVisibilityModel = {},
  getQuantity,
  onQuantityChange,
  formatDate = defaultFormatDate,
  getConditionColor = defaultGetConditionColor,
  getConditionLabel = defaultGetConditionLabel,
}: ProductVariantGridDetailsProps): JSX.Element => {
  const [localQuantities, setLocalQuantities] = useState<Record<number, number>>({});
  const productId = product?.productId ?? product?.product?.productId ?? 0;
  const variants = useMemo(() => {
    if (variantsProp) return variantsProp;
    if (product) return getVariants(product);
    return [];
  }, [variantsProp, product]);

  const handleQtyChange = (variantId: number, qty: number) => {
    setLocalQuantities((prev) => ({ ...prev, [variantId]: qty }));
    onQuantityChange?.(productId, variantId, qty);
  };

  const isColVisible = (col: string) => columnVisibilityModel[col] !== false;

  return (
    <div
      className="ops-product-variant-grid-details"
      style={{
        width: "100%",
        overflowX: "auto",
        marginLeft: bleedLeft ? 0 : undefined,
        padding: "12px",
        backgroundColor: "#f8fafc",
        borderRadius: "8px",
        border: "1px solid #e2e8f0",
        fontSize: "13px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {variants.map((variant, index) => {
          const variantId = variant.productVariantId ?? index;
          const locations = getVariantPickupLocations(variant);
          const totalStock = locations.reduce(
            (total, location) => total + (Number(location.availableStock) || 0),
            0,
          );
          const colorHex = getVariantColorHex(variant.color, variant.colorLabel);
          const currentQty =
            localQuantities[variantId] ??
            getQuantity?.(productId, variantId) ??
            (pickupLocationId != null
              ? getVariantQuantityAtLocation(variant, pickupLocationId) ?? (showZeroWhenUnmapped ? 0 : undefined)
              : undefined);

          const listPrice = variant.price;
          const discount = Math.max(0, variant.discount ?? 0);
          const discountAmount =
            listPrice != null
              ? variant.isDiscountPercent
                ? (listPrice * Math.min(discount, 100)) / 100
                : Math.min(discount, listPrice)
              : 0;
          const currentPrice = listPrice != null ? Math.max(0, listPrice - discountAmount) : undefined;
          const currency = variant.currency ?? "USD";

          return (
            <div
              key={variant.productVariantId ?? index}
              className="ops-product-variant-grid-details__row"
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                padding: "16px",
                display: "grid",
                gridTemplateColumns: [
                  isColVisible("specifications") ? "2fr" : null,
                  isColVisible("pricing") ? "1.2fr" : null,
                  isColVisible("pickupStock") ? "1.5fr" : null,
                  isColVisible("availability") ? "1fr" : null,
                  isColVisible("compliance") ? "1fr" : null,
                  quantityVisible ? "1fr" : null,
                ]
                  .filter(Boolean)
                  .join(" "),
                gap: "16px",
                alignItems: "start",
              }}
            >
              {/* Specifications */}
              {isColVisible("specifications") && (
                <div className="ops-product-variant-grid-details__section ops-product-variant-grid-details__specifications">
                  <div style={{ fontWeight: 600, color: "#1e293b", marginBottom: "8px", fontSize: "14px" }}>
                    {variant.sku ? `SKU: ${variant.sku}` : `Variant #${index + 1}`}
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                      gap: "6px 12px",
                      fontSize: "12px",
                      color: "#475569",
                    }}
                  >
                    <div>
                      <OpsText kind="inherit" component="span" style={{ color: "#94a3b8" }}>Size: </OpsText>
                      {displayValue(variant.sizeLabel)}
                    </div>
                    <div>
                      <OpsText kind="inherit" component="span" style={{ color: "#94a3b8" }}>Color: </OpsText>
                      {colorHex ? (
                        <OpsText kind="inherit" component="span" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                          <span
                            style={{
                              display: "inline-block",
                              width: 10,
                              height: 10,
                              borderRadius: "50%",
                              backgroundColor: colorHex,
                              border: "1px solid #cbd5e1",
                            }}
                          />
                          {variant.colorLabel || colorHex}
                        </OpsText>
                      ) : (
                        displayValue(variant.colorLabel)
                      )}
                    </div>
                    <div>
                      <OpsText kind="inherit" component="span" style={{ color: "#94a3b8" }}>Dimensions: </OpsText>
                      {variant.length != null || variant.breadth != null || variant.height != null
                        ? `${variant.length ?? "—"} × ${variant.breadth ?? "—"} × ${variant.height ?? "—"} cm`
                        : "—"}
                    </div>
                    <div>
                      <OpsText kind="inherit" component="span" style={{ color: "#94a3b8" }}>Weight: </OpsText>
                      {variant.weightKgs != null ? `${variant.weightKgs} kg` : "—"}
                    </div>
                    <div>
                      <OpsText kind="inherit" component="span" style={{ color: "#94a3b8" }}>HS Code: </OpsText>
                      {displayValue(variant.hsCode)}
                    </div>
                    <div>
                      <OpsText kind="inherit" component="span" style={{ color: "#94a3b8" }}>UPC: </OpsText>
                      {displayValue(variant.upc)}
                    </div>
                  </div>
                </div>
              )}

              {/* Pricing */}
              {isColVisible("pricing") && (
                <div className="ops-product-variant-grid-details__section ops-product-variant-grid-details__pricing" style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                  <div style={{ fontWeight: 600, color: "#1e293b", marginBottom: "4px" }}>Pricing</div>
                  <div>
                    <OpsText kind="inherit" component="span" style={{ color: "#94a3b8" }}>List: </OpsText>
                    <OpsText kind="inherit" component="span" style={{ textDecoration: discount > 0 ? "line-through" : "none" }}>
                      {formatCurrency(listPrice, currency)}
                    </OpsText>
                  </div>
                  {discount > 0 && (
                    <div style={{ color: "#dc2626" }}>
                      <OpsText kind="inherit" component="span">Discount: </OpsText>
                      {variant.isDiscountPercent ? `${discount}%` : formatCurrency(discount, currency)}
                    </div>
                  )}
                  <div style={{ fontWeight: 600, color: "#16a34a", fontSize: "13px" }}>
                    <OpsText kind="inherit" component="span">Current: </OpsText>
                    {formatCurrency(currentPrice, currency)}
                  </div>
                </div>
              )}

              {/* Pickup Stock */}
              {isColVisible("pickupStock") && (
                <div className="ops-product-variant-grid-details__section ops-product-variant-grid-details__pickup-stock ops-variant-stock">
                  <div className="ops-variant-stock__header">
                    <OpsText kind="inherit" component="span" className="ops-variant-stock__title">Stock</OpsText>
                    <OpsText kind="inherit" component="span" className="ops-variant-stock__total">
                      {totalStock} <OpsText kind="caption" component="small">units</OpsText>
                    </OpsText>
                  </div>
                  <div className="ops-variant-stock__locations">
                    {locations.length > 0 ? (
                      locations.map((location, locationIndex) => {
                        const locationId = getLocationId(location);
                        const locationName =
                          location.pickupLocation?.addressNickName ??
                          location.addressNickName ??
                          location.locationName ??
                          `Location ${locationId ?? locationIndex + 1}`;
                        const quantity = location.availableStock;

                        return (
                          <div
                            className="ops-variant-stock__location"
                            key={locationId ?? locationIndex}
                          >
                            <OpsText kind="inherit" component="span" className="ops-variant-stock__location-name">
                              {locationName}
                            </OpsText>
                            <OpsText kind="inherit" component="span" className="ops-variant-stock__quantity">
                              {quantity == null ? "—" : quantity}
                              {quantity != null && <OpsText kind="caption" component="small">units</OpsText>}
                            </OpsText>
                          </div>
                        );
                      })
                    ) : (
                      <OpsText kind="inherit" component="span" className="ops-variant-stock__empty">No locations assigned</OpsText>
                    )}
                  </div>
                </div>
              )}

              {/* Availability */}
              {isColVisible("availability") && (
                <div className="ops-product-variant-grid-details__section ops-product-variant-grid-details__availability" style={{ display: "flex", flexDirection: "column", gap: "4px", fontSize: "12px" }}>
                  <div style={{ fontWeight: 600, color: "#1e293b", marginBottom: "4px" }}>Availability</div>
                  <div>
                    <OpsText kind="inherit" component="span" style={{ color: "#94a3b8" }}>Available: </OpsText>
                    {formatDate(variant.itemAvailableFrom, "do MMM yyyy, HH:mm", variant.itemAvailableFromTimezone)}
                  </div>
                  <div>
                    <OpsText kind="inherit" component="span" style={{ color: "#94a3b8" }}>Expiry: </OpsText>
                    {formatDate(variant.expiryDate, "do MMM yyyy")}
                  </div>
                </div>
              )}

              {/* Compliance */}
              {isColVisible("compliance") && (
                <div className="ops-product-variant-grid-details__section ops-product-variant-grid-details__compliance" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <div style={{ fontWeight: 600, color: "#1e293b" }}>Compliance</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                    {variant.condition && (
                      <OpsText kind="inherit" component="span"
                        style={{
                          display: "inline-block",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          fontSize: "11px",
                          fontWeight: 500,
                          backgroundColor: BADGE_COLOR_STYLES[getConditionColor(variant.condition)]?.bg ?? "#f1f5f9",
                          color: BADGE_COLOR_STYLES[getConditionColor(variant.condition)]?.color ?? "#475569",
                          border: `1px solid ${BADGE_COLOR_STYLES[getConditionColor(variant.condition)]?.border ?? "#cbd5e1"}`,
                        }}
                      >
                        {getConditionLabel(variant.condition)}
                      </OpsText>
                    )}
                    {variant.isHazardous && (
                      <OpsText kind="inherit" component="span"
                        style={{
                          display: "inline-block",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          fontSize: "11px",
                          fontWeight: 500,
                          backgroundColor: BADGE_COLOR_STYLES.error.bg,
                          color: BADGE_COLOR_STYLES.error.color,
                          border: `1px solid ${BADGE_COLOR_STYLES.error.border}`,
                        }}
                      >
                        Hazardous
                      </OpsText>
                    )}
                    {variant.isAlcohol && (
                      <OpsText kind="inherit" component="span"
                        style={{
                          display: "inline-block",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          fontSize: "11px",
                          fontWeight: 500,
                          backgroundColor: BADGE_COLOR_STYLES.purple.bg,
                          color: BADGE_COLOR_STYLES.purple.color,
                          border: `1px solid ${BADGE_COLOR_STYLES.purple.border}`,
                        }}
                      >
                        Alcohol
                      </OpsText>
                    )}
                    {variant.itemModified && (
                      <OpsText kind="inherit" component="span"
                        style={{
                          display: "inline-block",
                          padding: "2px 8px",
                          borderRadius: "4px",
                          fontSize: "11px",
                          fontWeight: 500,
                          backgroundColor: BADGE_COLOR_STYLES.warning.bg,
                          color: BADGE_COLOR_STYLES.warning.color,
                          border: `1px solid ${BADGE_COLOR_STYLES.warning.border}`,
                        }}
                      >
                        Modified
                      </OpsText>
                    )}
                    {!variant.condition && !variant.isHazardous && !variant.isAlcohol && !variant.itemModified && (
                      <OpsText kind="inherit" component="span" style={{ color: "#94a3b8", fontSize: "12px" }}>Standard</OpsText>
                    )}
                  </div>
                </div>
              )}

              {/* Stock at location */}
              {quantityVisible && (
                <div className="ops-product-variant-grid-details__section ops-product-variant-grid-details__location-quantity">
                  <div style={{ fontWeight: 600, color: "#1e293b", marginBottom: "4px" }}>Stock at Location</div>
                  {quantityEditable ? (
                    <TextFieldInput
                      className="ops-variant-stock-input"
                      type="number"
                      fullWidth={false}
                      value={currentQty ?? ""}
                      placeholder="Not stocked"
                      inputProps={{ min: 0 }}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!Number.isNaN(val) && val >= 0) {
                          handleQtyChange(variantId, val);
                        }
                      }}
                      sx={{
                        width: "90px",
                        "& .MuiInputBase-input": {
                          padding: "4px 8px",
                          fontSize: "13px",
                        },
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#cbd5e1",
                        },
                        "& .MuiOutlinedInput-root": { borderRadius: "4px" },
                      }}
                    />
                  ) : (
                    <OpsText kind="inherit" component="span" style={{ fontSize: "13px", fontWeight: 500 }}>
                      {currentQty != null ? `${currentQty} units` : "—"}
                    </OpsText>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

ProductVariantGridDetails.displayName = "ProductVariantGridDetails";

export default ProductVariantGridDetails;
