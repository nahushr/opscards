import type { ReactNode } from "react";
import { ProductImageGallery, type ProductGalleryImageSource, type ProductGalleryVariantSource, type ProductImageGalleryLabels } from "../Products/ProductImageGallery";
import { OpsText } from "../Primitives/typography";
import { GridChip } from "./GridChip";
import type { OpsChipConfig } from "../Content/OpsViewSchemaRenderer";
import styles from "../../styles/grid.module.scss";

export interface GridProductDetailsData {
  productId?: number;
  title?: string | null;
  brand?: string | null;
  sku?: string | null;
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
  /** Single product details object (arrays are intentionally not accepted). */
  data: GridProductDetailsData;
  imageGalleryLabels: ProductImageGalleryLabels;
  /** Optional caller-owned labels and accessibility copy. Missing labels are omitted. */
  labels?: GridProductDetailsCellLabels;
  chips?: readonly OpsChipConfig[];
  onItemClick?: (data: GridProductDetailsData) => void;
  onImageClick?: (image: { key: string; label: string; url: string; index: number }, data: GridProductDetailsData) => void;
  onChipClick?: (chip: OpsChipConfig, data: GridProductDetailsData) => void;
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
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
  brandColor?: string;
  showImage?: boolean;
  /** For selectable rows, display the image without a separate gallery trigger. */
  imageInteractive?: boolean;
  showTitle?: boolean;
  showCategories?: boolean;
  showBrand?: boolean;
  showVariant?: boolean;
  /** Reserve the variant row when no size or color is available. */
  reserveVariantSpace?: boolean;
  showSku?: boolean;
  /** Allow title to wrap across up to two lines rather than truncating on one line */
  multilineTitle?: boolean;
  className?: string;
  testId?: string;
}

export interface GridProductDetailsCellLabels {
  productFallbackTitle?: string;
  productFallbackInitial?: string;
  /** Supports {sku}. When omitted, the SKU value is shown without a prefix. */
  skuTemplate?: string;
  priceAriaLabel?: string;
  /** Supports {discountLabel}. */
  discountAriaLabelTemplate?: string;
}

function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

function normalizeCategories(data: GridProductDetailsData): string[] {
  const supplied = data.categories?.length ? data.categories : data.category ? [data.category] : [];
  return supplied.flatMap((value) => value.split(/\s*(?:›|>)\s*/).map((part) => part.trim()).filter(Boolean));
}

/** Single-product identity and buying summary used by catalog grids and product cards. */
export function GridProductDetailsCell({
  data,
  imageGalleryLabels,
  labels,
  chips,
  onItemClick,
  onImageClick,
  onChipClick,
  onCustomConsoleLog,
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
  brandColor = "#18815b",
  showImage = true,
  imageInteractive = true,
  showTitle = true,
  showCategories = true,
  showBrand = true,
  showVariant = true,
  reserveVariantSpace = false,
  showSku = true,
  multilineTitle = false,
  className,
  testId = "grid-product-details-cell",
}: Readonly<GridProductDetailsCellProps>): JSX.Element {
  if (!data) return <></>;
  const emitLog = (event: string, payload: unknown) => {
    onCustomConsoleLog?.(event, payload);
  };
  const title = data.title?.trim() ?? "";
  const brand = data.brand?.trim() ?? "";
  const sku = data.sku?.trim() ?? "";
  const sizeLabel = data.sizeLabel?.trim() ?? "";
  const colorLabel = data.colorLabel?.trim() ?? "";
  const variantLabel = data.variantLabel?.trim() ?? "";
  const hasVariant = Boolean(sizeLabel || colorLabel || variantLabel);
  const categories = normalizeCategories(data);
  const resolvedImageSize = imageSize ?? 72;
  const hasPrice = price != null || compareAtPrice != null || Boolean(discountLabel);

  return (
    <div
      className={`${styles.gridProductDetailsCell} ${density === "compact" ? styles.gridProductDetailsCellCompact : styles.gridProductDetailsCellRegular} ${className ?? ""}`.trim()}
      data-test-id={testId}
      onClick={() => {
        onItemClick?.(data);
        emitLog("itemClick", { productId: data.productId, title: data.title, sku: data.sku });
      }}
      style={onItemClick || onCustomConsoleLog ? { cursor: "pointer" } : undefined}
    >
      {showImage && (
        <ProductImageGallery
          labels={imageGalleryLabels}
          images={data.images}
          imageVariants={data.imageVariants}
          productId={data.productId}
          title={title || labels?.productFallbackTitle}
          displayMode="thumbnail"
          size={resolvedImageSize}
          showImageLabels={false}
          interactive={imageInteractive}
          onImageClick={(image) => {
            onImageClick?.(image, data);
            emitLog("imageClick", { productId: data.productId, ...image });
          }}
          fallbackLabel={title.slice(0, 1) || labels?.productFallbackInitial}
          className={styles.gridProductDetailsGallery}
          testId={`${testId}-gallery`}
        />
      )}
      <div className={styles.gridProductDetailsContent}>
        {showBrand && brand && (
          <OpsText
            kind="overline"
            component="span"
            className={styles.gridProductDetailsBrand}
            sx={{ color: brandColor, fontSize: "var(--grid-product-details-brand-size)", fontWeight: 700, letterSpacing: "0.08em", lineHeight: 1.35 }}
          >
            {brand}
          </OpsText>
        )}
        {showTitle && title && (
          <OpsText
            kind="heading"
            component="span"
            className={styles.gridProductDetailsTitle}
            title={title}
            sx={{
              display: multilineTitle ? "-webkit-box" : "block",
              WebkitLineClamp: multilineTitle ? 2 : undefined,
              WebkitBoxOrient: multilineTitle ? "vertical" : undefined,
              maxWidth: "100%",
              overflow: "hidden",
              color: "#1f2b24",
              fontSize: "var(--grid-product-details-title-size)",
              fontWeight: 700,
              letterSpacing: "-0.02em",
              lineHeight: 1.3,
              textOverflow: "ellipsis",
              whiteSpace: multilineTitle ? "normal" : "nowrap",
              wordBreak: multilineTitle ? "break-word" : undefined,
            }}
          >
            {title}
          </OpsText>
        )}
        {showVariant && (hasVariant || reserveVariantSpace) && (
          <span
            className={`${styles.gridProductDetailsVariant}${!hasVariant ? ` ${styles.gridProductDetailsVariantReserved}` : ""}`}
            aria-hidden={!hasVariant || undefined}
          >
            {sizeLabel && <OpsText kind="secondary" component="span" sx={{ color: "inherit", fontSize: "inherit", lineHeight: "inherit" }}>{sizeLabel}</OpsText>}
            {colorLabel && (
              <span className={styles.gridProductDetailsColor}>
                {data.color && <span className={styles.gridProductDetailsColorDot} style={{ backgroundColor: data.color }} aria-hidden="true" />}
                <OpsText kind="secondary" component="span" sx={{ color: "inherit", fontSize: "inherit", lineHeight: "inherit" }}>{colorLabel}</OpsText>
              </span>
            )}
            {!sizeLabel && !colorLabel && variantLabel && <OpsText kind="secondary" component="span" sx={{ color: "inherit", fontSize: "inherit", lineHeight: "inherit" }}>{variantLabel}</OpsText>}
          </span>
        )}
        {showSku && sku && (
          <OpsText kind="secondary" component="span" className={styles.gridProductDetailsSku} title={labels?.skuTemplate ? interpolate(labels.skuTemplate, { sku }) : undefined}>
            {labels?.skuTemplate ? interpolate(labels.skuTemplate, { sku }) : sku}
          </OpsText>
        )}
        {hasPrice && (
          <div className={styles.gridProductDetailsPurchase} aria-label={labels?.priceAriaLabel}>
            <div className={styles.gridProductDetailsPurchaseInfo}>
              <div className={styles.gridProductDetailsPriceRow}>
                {price != null && (
                  <OpsText
                    kind="inherit"
                    component="strong"
                    className={styles.gridProductDetailsPrice}
                    sx={{ color: "#216b55", fontSize: "var(--grid-product-details-price-size)", fontWeight: 750, letterSpacing: "-0.035em", lineHeight: 1.2 }}
                  >
                    {price}
                  </OpsText>
                )}
                {compareAtPrice != null && <del className={styles.gridProductDetailsComparePrice}>{compareAtPrice}</del>}
                {discountLabel && (
                  <GridChip
                    label={discountLabel}
                    color={discountColor}
                    variant="outlined"
                    size="small"
                    className={styles.gridProductDetailsDiscount}
                    testId={`${testId}-discount`}
                    title={discountLabel}
                    aria-label={labels?.discountAriaLabelTemplate ? interpolate(labels.discountAriaLabelTemplate, { discountLabel }) : discountLabel}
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
        {(Boolean(showCategories && categories.length > 0) || Boolean(chips?.length)) && (
          <span className={styles.gridProductDetailsChips}>
            {chips?.map((chip, index) => (
              <GridChip
                key={`custom-${chip.label}-${index}`}
                label={chip.label}
                tone={chip.tone ?? "slate"}
                color={chip.color}
                size="small"
                onClick={(event) => {
                  event.stopPropagation();
                  onChipClick?.(chip, data);
                  emitLog("chipClick", { productId: data.productId, chip });
                }}
              />
            ))}
            {showCategories && categories.map((category, index) => (
              <GridChip
                key={`${category}-${index}`}
                label={category}
                color={categoryColor}
                variant="outlined"
                size="small"
                testId={`${testId}-category-${index + 1}`}
                onClick={(event) => {
                  event.stopPropagation();
                  emitLog("categoryChipClick", { productId: data.productId, category });
                }}
              />
            ))}
          </span>
        )}
      </div>
    </div>
  );
}

export default GridProductDetailsCell;
