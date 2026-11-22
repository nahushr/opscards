import ImagePreviewCell from "./ImagePreviewCell";
import type { SuperDataGridImageVariant } from "../../types";
import type { ProductImageGalleryLabels } from "../../../Products/ProductImageGallery";
import styles from "../../styles/resource-cells.module.css";

export interface ProductGridImage {
  url: string;
  label: string;
}

export interface ProductGridImageVariant {
  id: string;
  label: string;
  images: ProductGridImage[];
  fallbackLetter: string;
}

export interface ProductGridImageCellProps {
  images: ProductGridImage[];
  labels: ProductImageGalleryLabels;
  fallbackLetter: string;
  productId?: number;
  productTitle?: string;
  imageVariants?: ProductGridImageVariant[];
  selectedVariantId?: string;
  variantLabel?: string;
  imageButtonSize?: "grid" | "line-item" | "purchase-card";
}

/**
 * Standard product image thumbnail cell with preview modal and variant carousel support.
 */
export function ProductGridImageCell({
  images,
  labels,
  fallbackLetter,
  productId,
  productTitle,
  imageVariants = [],
  selectedVariantId,
  variantLabel,
  imageButtonSize = "grid",
}: Readonly<ProductGridImageCellProps>): JSX.Element {
  const galleryVariants: SuperDataGridImageVariant[] = imageVariants.map(
    (variant) => ({
      id: variant.id,
      label: variant.label,
      images: variant.images,
      fallbackLetter: variant.fallbackLetter,
    }),
  );
  const galleryTitle = productTitle?.trim() || variantLabel?.trim() || labels.productFallbackLabel;

  return (
    <div
      className={
        imageButtonSize === "line-item"
          ? styles.lineItemImagePreview
          : imageButtonSize === "purchase-card"
            ? styles.purchaseCardImagePreview
            : undefined
      }
      data-product-id={productId}
    >
      <ImagePreviewCell
        value={images}
        field="productImages"
        row={{ title: galleryTitle }}
        imageVariants={galleryVariants}
        selectedVariantId={selectedVariantId}
        labels={labels}
        options={{
          entityLabel: labels.productFallbackLabel,
          thumbnailAlt: labels.productFallbackLabel,
          fallbackLetter,
          thumbnailOnly: true,
          thumbnailSize: "default",
        }}
      />
    </div>
  );
}

export default ProductGridImageCell;
