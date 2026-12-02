import type { ReactNode } from "react";
import { ProductImageGallery, type ProductImageGalleryLabels } from "../Products/ProductImageGallery";
import { DEFAULT_IMAGE_GALLERY_LABELS } from "../Tables/defaultGridLabels";
import { OpsText } from "../Primitives/typography";
import { GridChip } from "./GridChip";
import type {
  CatalogItemSummary,
  OpsBaseComponentProps,
  OpsChipSpec,
  OpsImageClickPayload,
} from "../../models";
import styles from "../../styles/grid.module.scss";

export type GridProductDetailsChip = OpsChipSpec;

export type GridProductDetailsData = CatalogItemSummary;

export interface GridProductDetailsCellProps extends OpsBaseComponentProps {
  /** Single product details object (arrays are intentionally not accepted). */
  data: GridProductDetailsData;
  imageGalleryLabels?: ProductImageGalleryLabels;
  /** Optional caller-owned labels and accessibility copy. Missing labels are omitted. */
  labels?: GridProductDetailsCellLabels;
  chips?: readonly GridProductDetailsChip[];
  onItemClick?: (data: GridProductDetailsData) => void;
  onImageClick?: (image: OpsImageClickPayload, data: GridProductDetailsData) => void;
  onChipClick?: (chip: GridProductDetailsChip, data: GridProductDetailsData) => void;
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
  /** Render the outer card frame (border, padding, shadow). Defaults to true when standalone. */
  framed?: boolean;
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
  imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
  labels,
  chips,
  onItemClick,
  onImageClick,
  onChipClick,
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
  framed = true,
  className,
  style,
  testId = "grid-product-details-cell",
}: Readonly<GridProductDetailsCellProps>): JSX.Element {
  if (!data) return <></>;
  const emitLog = (_event: string, _payload: unknown) => {
  };
  const title = data.title?.trim() ?? "";
  const brand = data.brand?.trim() ?? "";
  const sku = data.sku?.trim() ?? "";
  const sizeLabel = data.sizeLabel?.trim() ?? "";
  const colorLabel = data.colorLabel?.trim() ?? "";
  const packagingLabel = data.packagingLabel?.trim() ?? data.packageType?.trim() ?? "";
  const variantLabel = data.variantLabel?.trim() ?? "";
  const hasVariant = Boolean(sizeLabel || colorLabel || packagingLabel || variantLabel);
  const categories = normalizeCategories(data);
  const resolvedChips = chips ?? data.chips;
  const resolvedImageSize = imageSize ?? 72;
  const hasPrice = price != null || compareAtPrice != null || Boolean(discountLabel);

  return (
    <div
      className={`${styles.gridProductDetailsCell} ${density === "compact" ? styles.gridProductDetailsCellCompact : styles.gridProductDetailsCellRegular} ${className ?? ""}`.trim()}
      data-test-id={testId}
      data-testid={testId}
      onClick={() => {
        onItemClick?.(data);
        emitLog("itemClick", { productId: data.productId, title: data.title, sku: data.sku });
      }}
      style={{
        ...(framed
          ? {
              width: "min(100%, 820px)",
              padding: 18,
              border: "1px solid #e2ebe4",
              borderRadius: 16,
              background: "#fff",
              boxShadow: "0 8px 24px rgb(28 56 38 / 7%)",
            }
          : undefined),
        ...(onItemClick ? { cursor: "pointer" } : undefined),
        ...style,
      }}
    >
      {showImage && (
        <ProductImageGallery
          labels={imageGalleryLabels}
          images={data.images}
          imageVariants={data.imageVariants}
          variantModalType="tabs"
          productId={data.productId}
          title={title || labels?.productFallbackTitle}
          displayMode="thumbnail"
          size={resolvedImageSize}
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
      <div className={styles.gridProductDetailsContent} data-test-id={`${testId}-content`} data-testid={`${testId}-content`}>
        {showBrand && brand && (
          <OpsText
            kind="overline"
            component="span"
            data-test-id={`${testId}-brand`}
            data-testid={`${testId}-brand`}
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
            data-test-id={`${testId}-title`}
            data-testid={`${testId}-title`}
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
            data-test-id={`${testId}-variant`}
            data-testid={`${testId}-variant`}
          >
            {sizeLabel && (
              <OpsText
                kind="secondary"
                component="span"
                data-test-id={`${testId}-size`}
                data-testid={`${testId}-size`}
                sx={{ color: "inherit", fontSize: "inherit", lineHeight: "inherit" }}
              >
                {sizeLabel}
              </OpsText>
            )}
            {colorLabel && (
              <span
                className={styles.gridProductDetailsColor}
                data-test-id={`${testId}-color`}
                data-testid={`${testId}-color`}
              >
                {data.color && (
                  <span
                    className={styles.gridProductDetailsColorDot}
                    style={{ backgroundColor: data.color }}
                    aria-hidden="true"
                    data-test-id={`${testId}-color-dot`}
                    data-testid={`${testId}-color-dot`}
                  />
                )}
                <OpsText kind="secondary" component="span" sx={{ color: "inherit", fontSize: "inherit", lineHeight: "inherit" }}>{colorLabel}</OpsText>
              </span>
            )}
            {packagingLabel && (
              <OpsText
                kind="secondary"
                component="span"
                data-test-id={`${testId}-packaging`}
                data-testid={`${testId}-packaging`}
                sx={{ color: "inherit", fontSize: "inherit", lineHeight: "inherit" }}
              >
                {packagingLabel}
              </OpsText>
            )}
            {!sizeLabel && !colorLabel && !packagingLabel && variantLabel && (
              <OpsText
                kind="secondary"
                component="span"
                data-test-id={`${testId}-variant-label`}
                data-testid={`${testId}-variant-label`}
                sx={{ color: "inherit", fontSize: "inherit", lineHeight: "inherit" }}
              >
                {variantLabel}
              </OpsText>
            )}
          </span>
        )}
        {showSku && sku && (
          <OpsText
            kind="secondary"
            component="span"
            className={styles.gridProductDetailsSku}
            data-test-id={`${testId}-sku`}
            data-testid={`${testId}-sku`}
            title={labels?.skuTemplate ? interpolate(labels.skuTemplate, { sku }) : undefined}
          >
            {labels?.skuTemplate ? interpolate(labels.skuTemplate, { sku }) : sku}
          </OpsText>
        )}
        {hasPrice && (
          <div
            className={styles.gridProductDetailsPurchase}
            aria-label={labels?.priceAriaLabel}
            data-test-id={`${testId}-purchase`}
            data-testid={`${testId}-purchase`}
          >
            <div className={styles.gridProductDetailsPurchaseInfo}>
              <div className={styles.gridProductDetailsPriceRow}>
                {price != null && (
                  <OpsText
                    kind="inherit"
                    component="strong"
                    className={styles.gridProductDetailsPrice}
                    data-test-id={`${testId}-price`}
                    data-testid={`${testId}-price`}
                    sx={{ color: "#216b55", fontSize: "var(--grid-product-details-price-size)", fontWeight: 750, letterSpacing: "-0.035em", lineHeight: 1.2 }}
                  >
                    {price}
                  </OpsText>
                )}
                {compareAtPrice != null && (
                  <del
                    className={styles.gridProductDetailsComparePrice}
                    data-test-id={`${testId}-compare-price`}
                    data-testid={`${testId}-compare-price`}
                  >
                    {compareAtPrice}
                  </del>
                )}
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
                <span
                  className={`${styles.gridProductDetailsAvailability} ${styles[`gridProductDetailsAvailability${availabilityTone[0].toUpperCase()}${availabilityTone.slice(1)}`]}`}
                  data-test-id={`${testId}-availability`}
                  data-testid={`${testId}-availability`}
                >
                  {availabilityLabel}
                </span>
              )}
            </div>
            {action && (
              <div
                className={styles.gridProductDetailsAction}
                data-test-id={`${testId}-action`}
                data-testid={`${testId}-action`}
              >
                {action}
              </div>
            )}
          </div>
        )}
        {(Boolean(showCategories && categories.length > 0) || Boolean(resolvedChips?.length)) && (
          <span
            className={styles.gridProductDetailsChips}
            data-test-id={`${testId}-chips`}
            data-testid={`${testId}-chips`}
          >
            {resolvedChips?.map((chip, index) => {
              const chipText = chip.text ?? chip.label ?? "";
              return (
                <GridChip
                  key={`custom-${chipText}-${index}`}
                  label={chipText}
                  tone={chip.tone ?? "slate"}
                  color={chip.color}
                  variant={chip.variant ?? "soft"}
                  size="small"
                  testId={`${testId}-chip-${index + 1}`}
                  onClick={onChipClick ? (event) => {
                    event.stopPropagation();
                    onChipClick(chip, data);
                    emitLog("chipClick", { productId: data.productId, chip });
                  } : undefined}
                />
              );
            })}
            {showCategories && categories.map((category, index) => (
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
