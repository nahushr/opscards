import { memo, useMemo, useState } from "react";
import styles from "../../styles/products.module.scss";
import { GridProductItemCell, type GridProductItemCellLabels, type GridProductItemData, type ProductBadgeColor } from "../Grid";
import { GridChip } from "../Grid/GridChip";
import type { OpsChipConfig } from "../Content/OpsViewSchemaRenderer";
import type { ProductGalleryVariantSource, ProductImageGalleryLabels } from "./ProductImageGallery";
import type { ProductStockLocationListLabels } from "../FulfillmentCenters/ProductStockLocationList";

export type { ProductBadgeColor } from "../Grid/GridProductItemCell";
export type SuperDataGridBadgeColor = ProductBadgeColor;

export interface ProductVariantGridInfo extends GridProductItemData {}

export interface ProductData {
  productId?: number;
  product?: {
    productId?: number;
    variants?: ProductVariantGridInfo[];
  };
  variants?: ProductVariantGridInfo[];
}

export interface ProductVariantGridDetailsProps {
  productItemLabels: GridProductItemCellLabels;
  locationLabels: ProductStockLocationListLabels;
  imageGalleryLabels: ProductImageGalleryLabels;
  product?: ProductData;
  variants?: ProductVariantGridInfo[];
  pickupLocationId?: number;
  showZeroWhenUnmapped?: boolean;
  bleedLeft?: boolean;
  quantityVisible?: boolean;
  quantityEditable?: boolean;
  columnVisibilityModel?: Record<string, boolean>;
  /** Modal style when clicking variant thumbnails: "picker" (default dropdown selector) or "tabs" */
  variantModalType?: "tabs" | "picker" | "auto";
  getQuantity?: (productId: number, productVariantId: number) => number | undefined;
  onQuantityChange?: (productId: number, productVariantId: number, quantity: number) => void;
  formatDate?: (value?: string, format?: string, timezone?: string) => string;
  getConditionColor?: (condition: string) => ProductBadgeColor;
  getConditionLabel?: (condition: string) => string;
  chips?: readonly OpsChipConfig[];
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
}

const getVariants = (product: ProductData): ProductVariantGridInfo[] =>
  product.variants ?? product.product?.variants ?? [];

const getLocationId = (location: NonNullable<ProductVariantGridInfo["pickupLocations"]>[number]): number | undefined =>
  location.pickupLocation?.pickupLocationId ?? location.pickupLocationId;

const getVariantQuantityAtLocation = (
  variant: ProductVariantGridInfo,
  pickupLocationId: number,
): number | undefined => {
  const mappedQuantity = variant.pickupLocationQuantities?.[pickupLocationId];
  if (mappedQuantity != null) return Number(mappedQuantity);
  const location = variant.pickupLocations?.find((item) => getLocationId(item) === pickupLocationId);
  return location?.availableStock == null ? undefined : Number(location.availableStock);
};

function buildImageVariants(variants: ProductVariantGridInfo[], labels: GridProductItemCellLabels): ProductGalleryVariantSource[] {
  return variants.map((variant, index) => {
    const size = variant.sizeLabel?.trim();
    const color = (variant.colorLabel ?? variant.color)?.trim();
    const previewUrl = variant.images
      ? typeof variant.images === "object" && !Array.isArray(variant.images)
        ? Object.values(variant.images)[0]
        : Array.isArray(variant.images)
          ? typeof variant.images[0] === "string"
            ? variant.images[0]
            : (variant.images[0] as any)?.url || (variant.images[0] as any)?.src
          : undefined
      : undefined;
    return {
      id: variant.productVariantId ?? index + 1,
      sku: variant.sku,
      upc: variant.upc,
      sizeLabel: size,
      colorLabel: color,
      color: variant.color,
      colorHex: variant.color,
      packageType: variant.packageType,
      packageQuantity: variant.packageQuantity,
      packageUnit: variant.packageUnit,
      price: variant.price,
      currency: variant.currency,
      discount: variant.discount,
      isDiscountPercent: variant.isDiscountPercent,
      condition: variant.condition,
      weightKgs: variant.weightKgs,
      dimensions: variant.length ? { length: variant.length, breadth: variant.breadth, height: variant.height, unit: labels.dimensionsUnit } : undefined,
      pickupLocations: variant.pickupLocations,
      model: variant.model,
      certificate: variant.certificate,
      previewUrl,
      label: [size, color].filter(Boolean).join(" · ") || labels.variantTemplate.replace(/\{index\}/g, String(index + 1)),
      images: variant.images,
      fallbackLabel: (variant.colorLabel ?? variant.sizeLabel ?? labels.imageFallbackInitial).slice(0, 1),
    };
  });
}

export const ProductVariantGridDetails = memo(({
  productItemLabels,
  locationLabels,
  imageGalleryLabels,
  product,
  variants: variantsProp,
  pickupLocationId,
  showZeroWhenUnmapped = false,
  bleedLeft = true,
  quantityVisible = false,
  quantityEditable = false,
  columnVisibilityModel = {},
  variantModalType = "picker",
  getQuantity,
  onQuantityChange,
  formatDate,
  getConditionColor,
  getConditionLabel,
  chips,
  onCustomConsoleLog,
}: ProductVariantGridDetailsProps): JSX.Element => {
  const [localQuantities, setLocalQuantities] = useState<Record<number, number>>({});
  const productId = product?.productId ?? product?.product?.productId ?? 0;
  const variants = useMemo(() => {
    if (variantsProp) return variantsProp;
    if (product) return getVariants(product);
    return [];
  }, [variantsProp, product]);
  const imageVariants = useMemo(() => buildImageVariants(variants, productItemLabels), [variants, productItemLabels]);

  const handleQtyChange = (variantId: number, quantity: number): void => {
    setLocalQuantities((current) => ({ ...current, [variantId]: quantity }));
    onQuantityChange?.(productId, variantId, quantity);
    onCustomConsoleLog?.("quantityChange", { productId, variantId, quantity });
  };

  return (
    <div
      className="ops-product-variant-grid-details"
      style={{
        width: "100%",
        marginLeft: bleedLeft ? 0 : undefined,
        padding: 0,
        boxSizing: "border-box",
      }}
    >
      {chips && chips.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
          {chips.map((chip, idx) => (
            <GridChip key={`${chip.label}-${idx}`} label={chip.label} tone={chip.tone ?? "slate"} color={chip.color} size="small" />
          ))}
        </div>
      )}
      <div className={`${styles.rows} ops-product-variant-grid-details__rows`}>
        {variants.map((variant, index) => {
          const variantId = variant.productVariantId ?? index + 1;
          const currentQuantity = localQuantities[variantId]
            ?? getQuantity?.(productId, variantId)
            ?? (pickupLocationId != null
              ? getVariantQuantityAtLocation(variant, pickupLocationId) ?? (showZeroWhenUnmapped ? 0 : undefined)
              : undefined);

          return (
            <div className={`${styles.row} ops-product-variant-grid-details__row`} key={variantId}>
              <GridProductItemCell
                data={{ ...variant, productId }}
                labels={productItemLabels}
                locationLabels={locationLabels}
                imageGalleryLabels={imageGalleryLabels}
                productId={productId}
                variantIndex={index}
                imageVariants={imageVariants}
                pickupLocationId={pickupLocationId}
                showZeroWhenUnmapped={showZeroWhenUnmapped}
                columnVisibilityModel={columnVisibilityModel}
                quantityVisible={quantityVisible}
                quantityEditable={quantityEditable}
                quantity={currentQuantity}
                variantModalType={variantModalType}
                onQuantityChange={(_productId, changedVariantId, quantity) => handleQtyChange(changedVariantId, quantity)}
                formatDate={formatDate}
                getConditionColor={getConditionColor}
                getConditionLabel={getConditionLabel}
                showConditionBadge
                skuPlacement="before-upc"
                testId={`product-variant-${variantId}`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
});

ProductVariantGridDetails.displayName = "ProductVariantGridDetails";

export default ProductVariantGridDetails;
