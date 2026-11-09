import { memo, type ReactNode } from "react";
import { PurchaseOrderProductCard } from "../Order/PurchaseOrderProductCard";
import type {
  PurchaseOrderProductSelection,
  PurchaseOrderProductVariant,
} from "../Order/PurchaseOrderProductCard";

export interface ProductPickerVariant {
  productVariantId: number;
  sku?: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  availableQuantity?: number;
  price?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  currency?: string;
  images?: Record<string, string>;
  model?: string;
  weightKgs?: number;
  length?: number;
  breadth?: number;
  height?: number;
  isDeleted?: boolean;
  pickupLocations?: Array<{ availableStock?: number }>;
}

export interface ProductPickerProduct {
  productId: number;
  title: string;
  sku?: string;
  brand?: string;
  condition?: string;
  price?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  currency?: string;
  model?: string;
  weightKgs?: number;
  length?: number;
  breadth?: number;
  height?: number;
  images?: Array<{ url: string; label: string }>;
  variants: ProductPickerVariant[];
}

export interface ProductPickerCardProps {
  product: ProductPickerProduct;
  selectedProductLines?: Array<{
    productId: number;
    productVariantId?: number;
  }>;
  onAdd: (
    productId: number,
    variantId?: number,
    quantity?: number,
    pricePerUnit?: number,
  ) => void;
  renderImage?: (params: {
    variant: { id: number; label: string };
    images: Array<{ url: string; label: string }>;
  }) => ReactNode;
}

const VARIANT_IMAGE_FIELDS: Array<[string, string]> = [
  ["main", "Main"],
  ["top", "Top"],
  ["bottom", "Bottom"],
  ["front", "Front"],
  ["back", "Back"],
  ["right", "Right"],
  ["left", "Left"],
  ["details", "Details"],
  ["defect", "Defect"],
  ["additional1", "Additional 1"],
  ["additional2", "Additional 2"],
  ["additional3", "Additional 3"],
];

const getVariantImages = (variant: ProductPickerVariant) =>
  VARIANT_IMAGE_FIELDS.flatMap(([key, label]) => {
    const url = variant.images?.[key];
    return url ? [{ src: url, alt: label }] : [];
  });

const getVariantStock = (variant: ProductPickerVariant): number | null => {
  if (variant.availableQuantity != null) return variant.availableQuantity;
  if (variant.pickupLocations?.length) {
    return variant.pickupLocations.reduce(
      (total, location) => total + (location.availableStock ?? 0),
      0,
    );
  }
  return null;
};

const getVariantSizingLabel = (variant: ProductPickerVariant): string =>
  variant.sizeLabel?.trim() || `Variant ${variant.productVariantId}`;

const getDimensions = (
  length?: number,
  breadth?: number,
  height?: number,
): string | undefined => {
  if (length == null || breadth == null || height == null) return undefined;
  return `${length} × ${breadth} × ${height} cm`;
};

const getConditionLabel = (condition?: string): string => {
  if (!condition) return "Unknown";
  switch (condition.toUpperCase()) {
    case "NEW":
      return "New";
    case "LIKE_NEW":
      return "Like New";
    case "REFURBISHED":
      return "Refurbished";
    case "USED":
      return "Used";
    case "FOR_PARTS":
      return "For Parts";
    default:
      return condition.charAt(0).toUpperCase() + condition.slice(1).toLowerCase().replace(/_/g, " ");
  }
};

export const ProductPickerCard = ({
  product,
  selectedProductLines,
  onAdd,
  renderImage,
}: ProductPickerCardProps): JSX.Element => {
  const variants = (product.variants ?? [])
    .filter((variant) => !variant.isDeleted)
    .map((variant) => ({
      id: variant.productVariantId,
      label: getVariantSizingLabel(variant),
      sku: variant.sku,
      availableQuantity: getVariantStock(variant),
      price: variant.price ?? product.price ?? 0,
      discount: variant.discount ?? product.discount,
      discountIsPercent: variant.isDiscountPercent ?? product.isDiscountPercent,
      currency: variant.currency ?? product.currency ?? "USD",
      images: getVariantImages(variant),
      model: variant.model ?? product.model,
      weightKgs: variant.weightKgs ?? product.weightKgs,
      dimensions: getDimensions(
        variant.length ?? product.length,
        variant.breadth ?? product.breadth,
        variant.height ?? product.height,
      ),
    }));

  const selectedVariantIds =
    selectedProductLines
      ?.filter((line) => line.productId === product.productId)
      .flatMap((line) =>
        line.productVariantId == null ? [] : [line.productVariantId],
      ) ?? [];

  const handleAddToOrder = (selection: PurchaseOrderProductSelection): void => {
    onAdd(
      product.productId,
      Number(selection.variantId),
      selection.quantity,
      selection.unitPrice,
    );
  };

  return (
    <div className="product-picker-card-wrapper">
      <PurchaseOrderProductCard
        data={{
          id: String(product.productId),
          title: product.title ?? "Product",
          brand: product.brand,
          condition: getConditionLabel(product.condition),
          variants,
        }}
        selectedVariantIds={selectedVariantIds}
        renderImageGalleryTrigger={
          renderImage
            ? (variant: PurchaseOrderProductVariant) => {
                const matched = variants.find((item) => item.id === variant.id);
                const images = (matched?.images ?? []).map((img) => ({
                  url: img.src,
                  label: img.alt,
                }));
                return renderImage({
                  variant: { id: Number(variant.id), label: variant.label },
                  images,
                });
              }
            : undefined
        }
        onAddToOrder={handleAddToOrder}
      />
    </div>
  );
};

export default memo(ProductPickerCard);
