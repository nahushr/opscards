import { memo, useCallback, useMemo, useState } from "react";
import styles from "../../styles/products.module.scss";
import { GridProductItemCell, type GridProductItemCellLabels, type ProductBadgeColor } from "../Grid";
import { GridChip } from "../Grid/GridChip";
import type { OpsBaseComponentProps, OpsChipSpec } from "../../models";
import type { ProductGalleryVariantSource, ProductImageGalleryLabels } from "./ProductImageGallery";
import { DEFAULT_IMAGE_GALLERY_LABELS } from "../Tables/defaultGridLabels";
import type { ProductStockLocationListLabels } from "../FulfillmentCenters/ProductStockLocationList";
import type { PickupLocationInventoryDialogOptions } from "../FulfillmentCenters/PickupLocationInventoryGrid";

export type { ProductBadgeColor } from "../Grid/GridProductItemCell";
export type { SuperDataGridBadgeColor, ProductVariantGridInfo, ProductData } from "./productTypes";
import type { ProductVariantGridInfo, ProductData } from "./productTypes";

export interface ProductVariantGridDetailsProps extends OpsBaseComponentProps {
  productItemLabels: GridProductItemCellLabels;
  locationLabels: ProductStockLocationListLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  imageGalleryLabels?: ProductImageGalleryLabels;
  productId?: number;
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
  chips?: readonly OpsChipSpec[];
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

function buildImageVariants(variants: ProductVariantGridInfo[], productId: number): ProductGalleryVariantSource[] {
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
      label: [size, color].filter(Boolean).join(" · ") || String(variant.productVariantId ?? index + 1),
      productId,
      sku: variant.sku,
      upc: variant.upc,
      sizeLabel: size,
      colorLabel: color,
      color: variant.color,
      colorHex: variant.color,
      packageType: variant.packageType ?? variant.packagingLabel,
      packageQuantity: variant.packageQuantity,
      packageUnit: variant.packageUnit,
      previewUrl,
      images: variant.images,
    };
  });
}

export const ProductVariantGridDetails = memo(({
  productItemLabels,
  locationLabels,
  inventoryDialog,
  imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
  productId: productIdProp,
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
  style,
  testId = "product-variant-grid-details",
}: ProductVariantGridDetailsProps): JSX.Element => {
  const [localQuantities, setLocalQuantities] = useState<Record<number, number>>({});
  const productId = productIdProp ?? product?.productId ?? product?.product?.productId ?? variantsProp?.[0]?.productId ?? 0;
  const variants = useMemo(() => {
    if (variantsProp) return variantsProp;
    if (product) return getVariants(product);
    return [];
  }, [variantsProp, product]);
  const imageVariants = useMemo(() => buildImageVariants(variants, productId), [variants, productId]);

  const handleQtyChange = useCallback((_productId: number, variantId: number, quantity: number): void => {
    setLocalQuantities((current) => ({ ...current, [variantId]: quantity }));
    onQuantityChange?.(productId, variantId, quantity);
  }, [onQuantityChange, productId]);

  return (
    <div
      className="ops-product-variant-grid-details"
      data-test-id={testId}
      data-testid={testId}
      style={{
        width: "100%",
        marginLeft: bleedLeft ? 0 : undefined,
        padding: 0,
        boxSizing: "border-box",
        ...style,
      }}
    >
      {chips && chips.length > 0 && (
        <div data-test-id={`${testId}-chips`} data-testid={`${testId}-chips`} style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
          {chips.map((chip, idx) => (
            <GridChip key={`${chip.label}-${idx}`} label={chip.label} tone={chip.tone ?? "slate"} color={chip.color} size="small" testId={`${testId}-chip-${idx}`} />
          ))}
        </div>
      )}
      <div className={`${styles.rows} ops-product-variant-grid-details__rows`} data-test-id={`${testId}-rows`} data-testid={`${testId}-rows`}>
        {variants.map((variant, index) => {
          const variantId = variant.productVariantId ?? index + 1;
          const currentQuantity = localQuantities[variantId]
            ?? getQuantity?.(productId, variantId)
            ?? (pickupLocationId != null
              ? getVariantQuantityAtLocation(variant, pickupLocationId) ?? (showZeroWhenUnmapped ? 0 : undefined)
              : (variant as { quantity?: number; orderedQuantity?: number }).quantity
                ?? (variant as { orderedQuantity?: number }).orderedQuantity);

          return (
            <div className={`${styles.row} ops-product-variant-grid-details__row`} key={variantId} data-test-id={`${testId}-row-${variantId}`} data-testid={`${testId}-row-${variantId}`}>
              <GridProductItemCell
                data={variant.productId === productId ? variant : { ...variant, productId }}
                labels={productItemLabels}
                locationLabels={locationLabels}
                inventoryDialog={inventoryDialog}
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
                onQuantityChange={handleQtyChange}
                formatDate={formatDate}
                getConditionColor={getConditionColor}
                getConditionLabel={getConditionLabel}
                showConditionBadge
                skuPlacement="before-upc"
                testId={(variant as { testId?: string }).testId ?? `${testId}-variant-${variantId}`}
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
