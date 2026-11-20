import type { ReactNode } from "react";
import { ProductImageGallery, type ProductGalleryImageSource, type ProductGalleryVariantSource } from "../Product/ProductImageGallery";
import { OpsText } from "../Primitives/typography";
import { GridChip } from "./GridChip";
import styles from "../../styles/grid.module.scss";

export interface GridProductDetailsData {
  productId?: number;
  title?: string | null;
  brand?: string | null;
  category?: string | null;
  categories?: readonly string[];
  sizeLabel?: string | null;
  colorLabel?: string | null;
  color?: string | null;
  variantLabel?: string | null;
  images?: ProductGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
}

export interface GridProductDetailsCellProps {
  data: GridProductDetailsData;
  imageSize?: number;
  price?: ReactNode;
  compareAtPrice?: ReactNode;
  discountLabel?: string | null;
  discountColor?: string;
  availabilityLabel?: string | null;
  availabilityTone?: "success" | "warning" | "error" | "neutral";
  action?: ReactNode;
  density?: "regular" | "compact";
  categoryColor?: string;
  showImage?: boolean;
  showTitle?: boolean;
  showCategories?: boolean;
  showBrand?: boolean;
  className?: string;
  testId?: string;
}

function normalizeCategories(data: GridProductDetailsData): string[] {
  const supplied = data.categories?.length ? data.categories : data.category ? [data.category] : [];
  return supplied.flatMap((value) => value.split(/\s*(?:›|>)\s*/).map((part) => part.trim()).filter(Boolean));
}

/** Product identity and buying summary used by catalog grids and product cards. */
export function GridProductDetailsCell({
  data,
  imageSize,
  price,
  compareAtPrice,
  discountLabel,
  discountColor = "#be123c",
  availabilityLabel,
  availabilityTone = "success",
  action,
  density = "regular",
  categoryColor = "#64748b",
  showImage = true,
  showTitle = true,
  showCategories = true,
  showBrand = true,
  className,
  testId = "grid-product-details-cell",
}: Readonly<GridProductDetailsCellProps>): JSX.Element {
  const title = data.title?.trim() ?? "";
  const brand = data.brand?.trim() ?? "";
  const sizeLabel = data.sizeLabel?.trim() ?? "";
  const colorLabel = data.colorLabel?.trim() ?? "";
  const variantLabel = data.variantLabel?.trim() ?? "";
  const categories = normalizeCategories(data);
  const variantImages = data.imageVariants ?? [];
  const resolvedImageSize = imageSize ?? (density === "regular" ? 172 : 72);
  const hasPrice = price != null || compareAtPrice != null || Boolean(discountLabel);

  return (
    <div
      className={`${styles.gridProductDetailsCell} ${density === "compact" ? styles.gridProductDetailsCellCompact : styles.gridProductDetailsCellRegular} ${className ?? ""}`.trim()}
      data-test-id={testId}
    >
      {showImage && (
        <ProductImageGallery
          images={data.images}
          imageVariants={variantImages}
          initialVariantId={variantImages[0]?.id}
          productId={data.productId}
          title={title || "Product"}
          displayMode="thumbnail"
          size={resolvedImageSize}
          fallbackLabel={title.slice(0, 1) || "P"}
          className={styles.gridProductDetailsGallery}
          testId={`${testId}-gallery`}
        />
      )}
      <div className={styles.gridProductDetailsContent}>
        {showBrand && brand && (
          <OpsText kind="overline" component="span" className={styles.gridProductDetailsBrand}>
            {brand}
          </OpsText>
        )}
        {showTitle && title && (
          <OpsText kind="heading" component="span" className={styles.gridProductDetailsTitle} title={title}>
            {title}
          </OpsText>
        )}
        {(sizeLabel || colorLabel || variantLabel) && (
          <span className={styles.gridProductDetailsVariant}>
            {sizeLabel && <OpsText kind="secondary" component="span">{sizeLabel}</OpsText>}
            {colorLabel && (
              <span className={styles.gridProductDetailsColor}>
                {data.color && <span className={styles.gridProductDetailsColorDot} style={{ backgroundColor: data.color }} aria-hidden="true" />}
                <OpsText kind="secondary" component="span">{colorLabel}</OpsText>
              </span>
            )}
            {!sizeLabel && !colorLabel && <OpsText kind="secondary" component="span">{variantLabel}</OpsText>}
          </span>
        )}
        {hasPrice && (
          <div className={styles.gridProductDetailsPurchase} aria-label="Product price">
            <div className={styles.gridProductDetailsPurchaseInfo}>
              <div className={styles.gridProductDetailsPriceRow}>
                {price != null && <OpsText kind="inherit" component="strong" className={styles.gridProductDetailsPrice}>{price}</OpsText>}
                {compareAtPrice != null && <del className={styles.gridProductDetailsComparePrice}>{compareAtPrice}</del>}
                {discountLabel && (
                  <GridChip
                    label={discountLabel}
                    color={discountColor}
                    variant="outlined"
                    size="small"
                    testId={`${testId}-discount`}
                    title={discountLabel}
                    aria-label={`Discount: ${discountLabel}`}
                  />
                )}
              </div>
              {availabilityLabel && (
                <span className={`${styles.gridProductDetailsAvailability} ${styles[`gridProductDetailsAvailability${availabilityTone[0].toUpperCase()}${availabilityTone.slice(1)}`]}`}>
                  {availabilityLabel}
                </span>
              )}
            </div>
            {action && <div className={styles.gridProductDetailsAction}>{action}</div>}
          </div>
        )}
        {showCategories && categories.length > 0 && (
          <span className={styles.gridProductDetailsChips}>
            {categories.map((category, index) => (
              <GridChip
                key={`${category}-${index}`}
                label={category}
                color={categoryColor}
                variant="outlined"
                size="small"
                testId={`${testId}-category-${index + 1}`}
              />
            ))}
          </span>
        )}
      </div>
    </div>
  );
}

export default GridProductDetailsCell;
