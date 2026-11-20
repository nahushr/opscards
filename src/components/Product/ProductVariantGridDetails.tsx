import { memo, useMemo, useState } from "react";
import { GridProductItemCell, type GridProductItemData, type ProductBadgeColor } from "../Grid";
import type { ProductGalleryVariantSource } from "./ProductImageGallery";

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

const defaultFormatDate = (value?: string, _format?: string, timezone?: string): string => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(value.includes("T") ? { hour: "numeric", minute: "2-digit" } : {}),
    ...(timezone ? { timeZone: timezone } : {}),
  });
};

function buildImageVariants(variants: ProductVariantGridInfo[]): ProductGalleryVariantSource[] {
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
      sizeLabel: size,
      colorLabel: color,
      color: variant.color,
      colorHex: variant.color,
      previewUrl,
      label: [size, color].filter(Boolean).join(" · ") || `Variant ${index + 1}`,
      images: variant.images,
      fallbackLabel: (variant.colorLabel ?? variant.sizeLabel ?? "V").slice(0, 1),
    };
  });
}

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
  getConditionColor,
  getConditionLabel,
}: ProductVariantGridDetailsProps): JSX.Element => {
  const [localQuantities, setLocalQuantities] = useState<Record<number, number>>({});
  const productId = product?.productId ?? product?.product?.productId ?? 0;
  const variants = useMemo(() => {
    if (variantsProp) return variantsProp;
    if (product) return getVariants(product);
    return [];
  }, [variantsProp, product]);
  const imageVariants = useMemo(() => buildImageVariants(variants), [variants]);

  const handleQtyChange = (variantId: number, quantity: number): void => {
    setLocalQuantities((current) => ({ ...current, [variantId]: quantity }));
    onQuantityChange?.(productId, variantId, quantity);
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
      <div className="ops-product-variant-grid-details__rows">
        {variants.map((variant, index) => {
          const variantId = variant.productVariantId ?? index + 1;
          const currentQuantity = localQuantities[variantId]
            ?? getQuantity?.(productId, variantId)
            ?? (pickupLocationId != null
              ? getVariantQuantityAtLocation(variant, pickupLocationId) ?? (showZeroWhenUnmapped ? 0 : undefined)
              : undefined);

          return (
            <div className="ops-product-variant-grid-details__row" key={variantId}>
              <GridProductItemCell
                data={{ ...variant, productId }}
                productId={productId}
                variantIndex={index}
                imageVariants={imageVariants}
                pickupLocationId={pickupLocationId}
                showZeroWhenUnmapped={showZeroWhenUnmapped}
                columnVisibilityModel={columnVisibilityModel}
                quantityVisible={quantityVisible}
                quantityEditable={quantityEditable}
                quantity={currentQuantity}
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
