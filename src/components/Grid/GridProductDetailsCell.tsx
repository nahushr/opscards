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
  images?: ProductGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
}

export interface GridProductDetailsCellProps {
  data: GridProductDetailsData;
  imageSize?: number;
  categoryColor?: string;
  brandColor?: string;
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

/** Cardless product identity renderer for catalog and data-grid columns. */
export function GridProductDetailsCell({
  data,
  imageSize = 72,
  categoryColor = "#64748b",
  brandColor = "#18815b",
  showImage = true,
  showTitle = true,
  showCategories = true,
  showBrand = true,
  className,
  testId = "grid-product-details-cell",
}: Readonly<GridProductDetailsCellProps>): JSX.Element {
  const title = data.title?.trim() ?? "";
  const brand = data.brand?.trim() ?? "";
  const categories = normalizeCategories(data);
  const variantImages = data.imageVariants ?? [];

  return (
    <div className={`${styles.gridProductDetailsCell} ${className ?? ""}`.trim()} data-test-id={testId}>
      {showImage && (
        <ProductImageGallery
          images={data.images}
          imageVariants={variantImages}
          initialVariantId={variantImages[0]?.id}
          productId={data.productId}
          title={title || "Product"}
          displayMode="thumbnail"
          size={imageSize}
          fallbackLabel={title.slice(0, 1) || "P"}
          className={styles.gridProductDetailsGallery}
          testId={`${testId}-gallery`}
        />
      )}
      <span className={styles.gridProductDetailsContent}>
        {showTitle && title && (
          <OpsText kind="inherit" component="span" className={styles.gridProductDetailsTitle} title={title}>
            {title}
          </OpsText>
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
        {showBrand && brand && (
          <GridChip label={`Brand: ${brand}`} color={brandColor} variant="soft" size="small" testId={`${testId}-brand`} />
        )}
      </span>
    </div>
  );
}

export default GridProductDetailsCell;
