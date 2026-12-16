import { memo, type CSSProperties, type ReactNode } from "react";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import MonitorWeightOutlinedIcon from "@mui/icons-material/MonitorWeightOutlined";
import StraightenOutlinedIcon from "@mui/icons-material/StraightenOutlined";
import { TextFieldInput } from "../Primitives/inputs";
import { OpsText } from "../Primitives/typography";
import { ProductImageGallery, type ProductGalleryVariantSource, type ProductImageGalleryLabels } from "../Products/ProductImageGallery";
import { DEFAULT_IMAGE_GALLERY_LABELS } from "../Tables/defaultGridLabels";
import { ProductStockLocationList, type ProductStockLocationListLabels } from "../FulfillmentCenters/ProductStockLocationList";
import type { PickupLocationInventoryDialogOptions } from "../FulfillmentCenters/PickupLocationInventoryGrid";
import { GridChip, type GridChipTone } from "./GridChip";
import type { CatalogVariantCore, OpsGalleryImageSource } from "../../models";
import styles from "../../styles/grid.module.scss";

export type ProductBadgeColor =
  | "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" | "slate" | "purple";

export interface GridProductItemLocation {
  pickupLocation?: { pickupLocationId?: number; addressNickName?: string };
  pickupLocationId?: number;
  addressNickName?: string;
  locationName?: string;
  availableStock?: number;
  productCount?: number | null;
  packageCount?: number | null;
  packageQuantity?: number | null;
}

export interface GridProductItemData
  extends Partial<Omit<CatalogVariantCore, "descriptionHtml" | "notes" | "modificationHtml">> {
  productVariantId?: number;
  productId?: number;
  descriptionHtml?: string;
  notes?: string;
  modificationHtml?: string;
  images?: OpsGalleryImageSource;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: GridProductItemLocation[];
}

/** Display copy and formatting labels used by a product variant row. */
export interface GridProductItemCellLabels {
  emptyValue: string;
  defaultCurrency: string;
  dateLocale?: string;
  variantTemplate: string;
  skuTemplate: string;
  skuLabel: string;
  upcLabel: string;
  dimensionsTemplate: string;
  dimensionsUnit: string;
  weightTemplate: string;
  weightUnit: string;
  hsCodeLabel: string;
  hazardousLabel: string;
  alcoholLabel: string;
  modifiedLabel: string;
  standardConditionLabel: string;
  pricingTitle: string;
  discountPercentTemplate: string;
  discountAmountTemplate: string;
  availabilityTitle: string;
  availableLabel: string;
  expiryLabel: string;
  stockTitle: string;
  notStockedPlaceholder: string;
  unitSingular: string;
  unitPlural: string;
  quantityTemplate: string;
  locationNameTemplate: string;
  imageFallbackInitial: string;
  conditionLabels: Readonly<Record<string, string>>;
}

export interface GridProductItemCellProps {
  data: GridProductItemData;
  labels: GridProductItemCellLabels;
  locationLabels: ProductStockLocationListLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  productId?: number;
  variantIndex?: number;
  imageVariants?: readonly ProductGalleryVariantSource[];
  imageGalleryLabels?: ProductImageGalleryLabels;
  pickupLocationId?: number;
  showZeroWhenUnmapped?: boolean;
  columnVisibilityModel?: Record<string, boolean>;
  quantityVisible?: boolean;
  quantityEditable?: boolean;
  quantity?: number;
  onQuantityChange?: (productId: number, productVariantId: number, quantity: number) => void;
  formatDate?: (value?: string, format?: string, timezone?: string) => string;
  getConditionColor?: (condition: string) => ProductBadgeColor;
  getConditionLabel?: (condition: string) => string;
  showConditionBadge?: boolean;
  skuPlacement?: "identity" | "before-upc";
  variantModalType?: "tabs" | "picker" | "auto";
  className?: string;
  testId?: string;
}

const conditionTone = (color: ProductBadgeColor): GridChipTone => {
  switch (color) {
    case "success": return "green";
    case "warning": return "amber";
    case "error": return "rose";
    case "info": return "cyan";
    case "primary": return "blue";
    case "purple": return "purple";
    default: return "slate";
  }
};

const defaultConditionColor = (condition: string): ProductBadgeColor => {
  if (condition.includes("DEFECT")) return "warning";
  if (condition.includes("PRE_OWNED")) return "purple";
  if (condition.startsWith("NEW")) return "success";
  return "slate";
};

const interpolate = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

const defaultFormatDate = (value: string | undefined, timezone: string | undefined, locale: string | undefined, emptyValue: string): string => {
  if (!value) return emptyValue;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const formatted = date.toLocaleString(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(value.includes("T") ? { hour: "numeric", minute: "2-digit" } : {}),
    ...(timezone ? { timeZone: timezone } : {}),
  });
  return formatted;
};

const getLocationId = (location: GridProductItemLocation): number | undefined =>
  location.pickupLocation?.pickupLocationId ?? location.pickupLocationId;

function getLocations(data: GridProductItemData, locationNameTemplate: string): GridProductItemLocation[] {
  const quantities = data.pickupLocationQuantities ?? {};
  if (data.pickupLocations?.length) {
    return data.pickupLocations.map((location) => {
      const locationId = getLocationId(location);
      const quantity = locationId == null ? undefined : quantities[locationId];
      return location.availableStock != null
        ? location
        : quantity == null
          ? location
          : { ...location, availableStock: Number(quantity) };
    });
  }
  return Object.entries(quantities).map(([locationId, availableStock]) => ({
    pickupLocationId: Number(locationId),
    locationName: interpolate(locationNameTemplate, { locationId }),
    availableStock: Number(availableStock),
  }));
}

function formatMoney(value: number | undefined, currency: string, emptyValue: string): string {
  if (value == null || !Number.isFinite(value)) return emptyValue;
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

function SpecValue({ label, value, swatch }: { label?: string; value: ReactNode; swatch?: string }): JSX.Element {
  return (
    <span className={styles.gridProductItemSpec}>
      {label && <OpsText kind="caption" component="span">{label}</OpsText>}
      <span className={styles.gridProductItemSpecValue}>
        {swatch && <span aria-hidden="true" className={styles.gridProductItemSwatch} style={{ backgroundColor: swatch }} />}
        <OpsText kind="inherit" component="span" title={typeof value === "string" ? value : undefined}>{value}</OpsText>
      </span>
    </span>
  );
}

/** Cardless details content for one product variant; parent layouts own any card surface. */
export const GridProductItemCell = memo(function GridProductItemCell({
  data,
  labels,
  locationLabels,
  inventoryDialog,
  productId = data.productId ?? 0,
  variantIndex = 0,
  imageVariants = [],
  imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
  pickupLocationId,
  showZeroWhenUnmapped = false,
  columnVisibilityModel = {},
  quantityVisible = false,
  quantityEditable = false,
  quantity,
  onQuantityChange,
  formatDate,
  getConditionColor,
  getConditionLabel,
  showConditionBadge = false,
  skuPlacement = "identity",
  variantModalType = "picker",
  className,
  testId = "grid-product-item-cell",
}: Readonly<GridProductItemCellProps>): JSX.Element {
  const resolvedFormatDate = formatDate ?? ((value?: string, _format?: string, timezone?: string) =>
    defaultFormatDate(value, timezone, labels.dateLocale, labels.emptyValue));
  const resolvedConditionColor = getConditionColor ?? defaultConditionColor;
  const resolvedConditionLabel = getConditionLabel ?? ((condition: string) => labels.conditionLabels[condition] ?? condition);
  const variantId = data.productVariantId ?? variantIndex + 1;
  const sizeLabel = data.sizeLabel?.trim();
  const colorLabel = (data.colorLabel ?? data.color)?.trim();
  const packagingLabel = data.packageType?.trim() || data.packagingLabel?.trim();
  const variantLabel = [sizeLabel, colorLabel, packagingLabel]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join(" · ") || interpolate(labels.variantTemplate, { index: variantIndex + 1 });
  const locations = getLocations(data, labels.locationNameTemplate);
  const mappedQuantity = data.pickupLocationQuantities?.[pickupLocationId ?? -1]
    ?? locations.find((location) => getLocationId(location) === pickupLocationId)?.availableStock;
  const currentQuantity = quantity ?? (mappedQuantity == null && showZeroWhenUnmapped ? 0 : mappedQuantity);
  const listPrice = data.price;
  const discount = Math.max(0, data.discount ?? 0);
  const discountAmount = listPrice == null
    ? 0
    : data.isDiscountPercent
      ? (listPrice * Math.min(discount, 100)) / 100
      : Math.min(discount, listPrice);
  const currency = data.currency ?? labels.defaultCurrency;
  const currentPrice = listPrice == null ? undefined : Math.max(0, listPrice - discountAmount);
  const visible = (column: string): boolean => columnVisibilityModel[column] !== false;
  const showPricing = visible("pricing");
  const showAvailability = visible("availability");
  const showFinancials = showPricing || showAvailability;
  const showQuantity = quantityVisible && visible("locationQuantity");
  const responsiveGridColumns = [
    visible("specifications") ? "minmax(200px, 1.2fr)" : "0px",
    showFinancials ? "minmax(180px, 1fr)" : "0px",
    visible("pickupStock") ? "minmax(260px, 1.6fr)" : "0px",
    showQuantity ? "minmax(64px, auto)" : "0px",
  ].join(" ");
  const conditionBadge = showConditionBadge && visible("compliance") && data.condition ? (
    <GridChip
      label={resolvedConditionLabel(data.condition)}
      tone={conditionTone(resolvedConditionColor(data.condition))}
      size="small"
      className={styles.gridProductItemImageBadgeChip}
    />
  ) : null;
  const specifications: ReactNode[] = [];
  const detailsAfterUpc: ReactNode[] = [];
  if (data.length != null || data.breadth != null || data.height != null) {
    const dimensions = interpolate(labels.dimensionsTemplate, {
      length: data.length ?? labels.emptyValue,
      breadth: data.breadth ?? labels.emptyValue,
      height: data.height ?? labels.emptyValue,
      unit: labels.dimensionsUnit,
    });
    if (skuPlacement === "before-upc") {
      detailsAfterUpc.push(
        <span key="dimensions" className={styles.gridProductItemAfterUpcItem} data-test-id={`${testId}-dimensions`}>
          <StraightenOutlinedIcon aria-hidden="true" className={styles.gridProductItemAfterUpcIcon} />
          <OpsText kind="caption" component="span">{dimensions}</OpsText>
        </span>,
      );
    } else {
      specifications.push(<SpecValue key="dimensions" value={dimensions} />);
    }
  }
  if (data.weightKgs != null) {
    const weight = interpolate(labels.weightTemplate, { weight: data.weightKgs, unit: labels.weightUnit });
    if (skuPlacement === "before-upc") {
      detailsAfterUpc.push(
        <span key="weight" className={styles.gridProductItemAfterUpcItem} data-test-id={`${testId}-weight`}>
          <MonitorWeightOutlinedIcon aria-hidden="true" className={styles.gridProductItemAfterUpcIcon} />
          <OpsText kind="caption" component="span">{weight}</OpsText>
        </span>,
      );
    } else {
      specifications.push(<SpecValue key="weight" value={weight} />);
    }
  }
  if (data.hsCode) specifications.push(<SpecValue key="hs-code" label={labels.hsCodeLabel} value={data.hsCode} />);
  const hasAdditionalCompliance = data.isHazardous || data.isAlcohol || data.itemModified || !data.condition;
  const complianceChips = visible("compliance") && hasAdditionalCompliance ? (
    <span className={styles.gridProductItemInlineBadges}>
      {data.isHazardous && <GridChip label={labels.hazardousLabel} tone="rose" size="small" />}
      {data.isAlcohol && <GridChip label={labels.alcoholLabel} tone="purple" size="small" />}
      {data.itemModified && <GridChip label={labels.modifiedLabel} tone="amber" size="small" />}
      {!data.condition && !data.isHazardous && !data.isAlcohol && !data.itemModified && <OpsText kind="caption" component="span">{labels.standardConditionLabel}</OpsText>}
    </span>
  ) : null;
  const gridColumns = [
    visible("specifications") ? "minmax(200px, 1.2fr)" : null,
    showFinancials ? "minmax(180px, 1fr)" : null,
    visible("pickupStock") ? "minmax(260px, 1.6fr)" : null,
    showQuantity ? "minmax(64px, auto)" : null,
  ].filter(Boolean).join(" ") || "minmax(0, 1fr)";

  return (
    <div
      className={`${styles.gridProductItemCell} ${className ?? ""}`.trim()}
      style={{
        gridTemplateColumns: gridColumns,
        "--grid-product-item-responsive-columns": responsiveGridColumns,
      } as CSSProperties}
      data-test-id={testId}
    >
      {visible("specifications") && (
        <section className={`${styles.gridProductItemSection} ${styles.gridProductItemIdentity}`}>
          <div className={styles.gridProductItemIdentityHeader}>
            <span className={styles.gridProductItemImageBadgeWrap}>
              {conditionBadge && <span className={styles.gridProductItemImageBadge}>{conditionBadge}</span>}
              <ProductImageGallery
                labels={imageGalleryLabels}
                images={data.images}
                imageVariants={imageVariants}
                initialVariantId={variantId}
                variantModalType={variantModalType}
                productId={productId}
                variantId={variantId}
                variantLabel={variantLabel}
                title={data.sku ? interpolate(labels.skuTemplate, { sku: data.sku }) : interpolate(labels.variantTemplate, { index: variantIndex + 1 })}
                displayMode="thumbnail"
                size={96}
                fallbackLabel={(data.colorLabel ?? data.sizeLabel ?? labels.imageFallbackInitial).slice(0, 1)}
                testId={`${testId}-variant-${variantId}-gallery`}
              />
            </span>
            <div className={styles.gridProductItemIdentityText}>
              {skuPlacement === "identity" && (
                <OpsText kind="inherit" component="strong" className={styles.gridProductItemSku}>
                  {data.sku ? interpolate(labels.skuTemplate, { sku: data.sku }) : interpolate(labels.variantTemplate, { index: variantIndex + 1 })}
                </OpsText>
              )}
              {skuPlacement === "before-upc" ? (
                <div className={styles.gridProductItemVariantInline} data-test-id={`${testId}-variant-labels`}>
                  {sizeLabel && <OpsText kind="caption" component="span" className={styles.gridProductItemVariantSize} data-test-id={`${testId}-size`}>{sizeLabel}</OpsText>}
                  {colorLabel && (
                    <span className={styles.gridProductItemVariantColor} data-test-id={`${testId}-color`}>
                      <span aria-hidden="true" className={styles.gridProductItemSwatch} style={{ backgroundColor: data.color ?? "#64748b" }} />
                      <OpsText kind="caption" component="span">{colorLabel}</OpsText>
                    </span>
                  )}
                  {packagingLabel && <OpsText kind="caption" component="span" className={styles.gridProductItemVariantSize} data-test-id={`${testId}-packaging`}>{packagingLabel}</OpsText>}
                  {!sizeLabel && !colorLabel && !packagingLabel && variantLabel && <OpsText kind="caption" component="span">{variantLabel}</OpsText>}
                </div>
              ) : (
                <>
                  {sizeLabel && <OpsText kind="caption" component="span" className={styles.gridProductItemVariantSize}>{sizeLabel}</OpsText>}
                  {colorLabel && (
                    <span className={styles.gridProductItemVariantColor}>
                      <span aria-hidden="true" className={styles.gridProductItemSwatch} style={{ backgroundColor: data.color ?? "#64748b" }} />
                      <OpsText kind="caption" component="span">{colorLabel}</OpsText>
                    </span>
                  )}
                  {packagingLabel && <OpsText kind="caption" component="span" className={styles.gridProductItemVariantSize}>{packagingLabel}</OpsText>}
                  {!sizeLabel && !colorLabel && !packagingLabel && variantLabel && <OpsText kind="caption" component="span">{variantLabel}</OpsText>}
                </>
              )}
              <div className={styles.gridProductItemSpecs}>
                {specifications.map((specification, index) => index === specifications.length - 1 && complianceChips
                  ? <span key="final-spec-with-status" className={styles.gridProductItemSpecAndBadges}>{specification}{complianceChips}</span>
                  : specification)}
                {!specifications.length && complianceChips}
              </div>
            </div>
          </div>
          {skuPlacement === "before-upc" && data.sku && (
            <div className={styles.gridProductItemUpcRow}>
                  <SpecValue label={labels.skuLabel} value={data.sku} />
            </div>
          )}
          {data.upc && (
            <div className={styles.gridProductItemUpcRow}>
              <SpecValue label={labels.upcLabel} value={data.upc} />
            </div>
          )}
          {detailsAfterUpc.length > 0 && (
            <div className={styles.gridProductItemAfterUpcDetails} data-test-id={`${testId}-dimensions-weight`}>
              {detailsAfterUpc}
            </div>
          )}
        </section>
      )}

      {showFinancials && (
        <section className={`${styles.gridProductItemSection} ${styles.gridProductItemFinancials}`}>
          {showPricing && (
            <div className={`${styles.gridProductItemFinancialGroup} ${styles.gridProductItemPricing}`}>
              <OpsText kind="caption" component="span" className={styles.gridProductItemSectionTitle}>{labels.pricingTitle}</OpsText>
              <span className={styles.gridProductItemFinancialValues}>
                <OpsText kind="body" component="strong" className={styles.gridProductItemCurrentPrice}>
                  {formatMoney(currentPrice, currency, labels.emptyValue)}
                </OpsText>
                {discount > 0 && (
                  <>
                    <OpsText kind="caption" component="span" className={styles.gridProductItemListPrice}>{formatMoney(listPrice, currency, labels.emptyValue)}</OpsText>
                    <GridChip
                      label={data.isDiscountPercent
                        ? interpolate(labels.discountPercentTemplate, { percent: discount })
                        : interpolate(labels.discountAmountTemplate, { amount: formatMoney(discount, currency, labels.emptyValue) })}
                      color="#be123c"
                      variant="outlined"
                      size="small"
                      testId={`${testId}-discount`}
                    />
                  </>
                )}
              </span>
            </div>
          )}
          {showAvailability && (
            <div className={`${styles.gridProductItemFinancialGroup} ${styles.gridProductItemAvailability}`}>
              <OpsText kind="caption" component="span" className={styles.gridProductItemSectionTitle}>{labels.availabilityTitle}</OpsText>
              <span className={styles.gridProductItemAvailabilityDates}>
                <OpsText kind="secondary" component="span" className={styles.gridProductItemAvailabilityLine}>
                  <EventOutlinedIcon aria-hidden="true" className={styles.gridProductItemAvailabilityIcon} />
                  <span className={styles.gridProductItemAvailabilityLabel}>{labels.availableLabel}</span>
                  <span className={styles.gridProductItemAvailabilityValue}>
                    {resolvedFormatDate(data.itemAvailableFrom, undefined, data.itemAvailableFromTimezone)}
                  </span>
                </OpsText>
                <OpsText kind="secondary" component="span" className={styles.gridProductItemAvailabilityLine}>
                  <EventOutlinedIcon aria-hidden="true" className={styles.gridProductItemAvailabilityIcon} />
                  <span className={styles.gridProductItemAvailabilityLabel}>{labels.expiryLabel}</span>
                  <span className={styles.gridProductItemAvailabilityValue}>{resolvedFormatDate(data.expiryDate)}</span>
                </OpsText>
              </span>
            </div>
          )}
        </section>
      )}

      {visible("pickupStock") && (
        <section className={`${styles.gridProductItemSection} ${styles.gridProductItemStock}`}>
          <ProductStockLocationList
            labels={locationLabels}
            inventoryDialog={inventoryDialog}
            title={locationLabels.title}
            disabledBgCard
            locations={locations.map((location, index) => {
              const locationId = getLocationId(location);
              return {
                id: locationId ?? index,
                name: location.pickupLocation?.addressNickName
                  ?? location.addressNickName
                  ?? location.locationName
                  ?? interpolate(labels.locationNameTemplate, { locationId: locationId ?? index + 1 }),
                quantity: location.availableStock,
                productCount: location.productCount,
                packageCount: location.packageCount,
                packageQuantity: location.packageQuantity,
              };
            })}
            maxHeight={176}
            showSummary
            showQuantity
            testId={`${testId}-locations`}
          />
        </section>
      )}

      {showQuantity && (
        <section className={`${styles.gridProductItemSection} ${styles.gridProductItemQuantity}`}>
          <OpsText kind="caption" component="span" className={styles.gridProductItemSectionTitle}>{labels.stockTitle}</OpsText>
          {quantityEditable ? (
            <TextFieldInput
              className="ops-variant-stock-input"
              type="number"
              fullWidth
              value={currentQuantity ?? ""}
              placeholder={labels.notStockedPlaceholder}
              inputProps={{ min: 0 }}
              onChange={(event) => {
                const nextQuantity = Number.parseInt(event.target.value, 10);
                if (Number.isInteger(nextQuantity) && nextQuantity >= 0) {
                  onQuantityChange?.(productId, variantId, nextQuantity);
                }
              }}
            />
          ) : <OpsText kind="body" component="strong">{currentQuantity == null
            ? labels.emptyValue
            : interpolate(labels.quantityTemplate, { quantity: currentQuantity, unit: currentQuantity === 1 ? labels.unitSingular : labels.unitPlural })}</OpsText>}
        </section>
      )}
    </div>
  );
});

GridProductItemCell.displayName = "GridProductItemCell";

export default GridProductItemCell;
