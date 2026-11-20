import type { ReactNode } from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import StraightenOutlinedIcon from "@mui/icons-material/StraightenOutlined";
import { ProductImageGallery, type ProductGalleryImageSource, type ProductGalleryVariantSource } from "../Product/ProductImageGallery";
import { OpsText } from "../Primitives/typography";
import { GridChip, type GridChipTone, type GridChipVariant } from "./GridChip";
import styles from "../../styles/grid.module.scss";

export interface GridPackageDimensions {
  length?: string | number | null;
  width?: string | number | null;
  breadth?: string | number | null;
  height?: string | number | null;
  unit?: string;
}

export interface GridPackageDetailsCellProps {
  /** Package name shown beside its image. */
  title?: string | null;
  /** Gallery images; clicking the thumbnail opens the shared OpsCards image modal. */
  images?: ProductGalleryImageSource;
  /** Package variants shown as tabs inside the gallery modal. */
  imageVariants?: readonly ProductGalleryVariantSource[];
  /** Package type used for the built-in type chip. */
  type?: string | null;
  /** Optional custom chip, which replaces the built-in type chip. */
  typeChip?: ReactNode;
  /** Custom color, tone, and surface for the built-in type chip. */
  typeColor?: string;
  typeTone?: GridChipTone;
  typeVariant?: GridChipVariant;
  /** Optional dot indicator before the type chip label. Defaults to false. */
  typeDot?: boolean;
  /** Dimensions as preformatted text or individual measurements. */
  dimensions?: GridPackageDimensions | string | null;
  dimensionUnit?: string;
  dimensionLabel?: string;
  imageSize?: number;
  fallbackLabel?: string;
  titleIcon?: ReactNode;
  showImage?: boolean;
  showTitle?: boolean;
  showType?: boolean;
  showDimensions?: boolean;
  emptyText?: string;
  className?: string;
  testId?: string;
}

const TYPE_TONES: Readonly<Record<string, GridChipTone>> = {
  STANDARD: "cyan",
  FRAGILE: "rose",
  OVERSIZED: "purple",
  ENVELOPE: "teal",
  BOX: "cyan",
  TUBE: "indigo",
  CUSTOM: "green",
};

function formatDimensions(
  dimensions: GridPackageDetailsCellProps["dimensions"],
  defaultUnit: string,
): string {
  if (typeof dimensions === "string") return dimensions.trim();
  if (!dimensions) return "";

  const values = [dimensions.length, dimensions.width ?? dimensions.breadth, dimensions.height];
  if (values.every((value) => value == null || String(value).trim() === "")) return "";

  const unit = dimensions.unit ?? defaultUnit;
  return `${values.map((value) => value == null || String(value).trim() === "" ? "—" : String(value).trim()).join(" × ")}${unit ? ` ${unit}` : ""}`;
}

function formatType(type: string): string {
  const normalized = type.trim();
  if (!normalized) return "";
  return normalized.toLowerCase().replace(/[_-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

/** Compact package identity renderer for data-grid columns. It intentionally has no card wrapper. */
export function GridPackageDetailsCell({
  title,
  images,
  imageVariants,
  type,
  typeChip,
  typeColor,
  typeTone,
  typeVariant,
  typeDot = false,
  dimensions,
  dimensionUnit = "cm",
  dimensionLabel = "Dims",
  imageSize = 72,
  fallbackLabel,
  titleIcon,
  showImage = true,
  showTitle = true,
  showType = true,
  showDimensions = true,
  emptyText = "—",
  className,
  testId = "grid-package-details-cell",
}: Readonly<GridPackageDetailsCellProps>): JSX.Element {
  const titleText = title?.trim() ?? "";
  const typeText = formatType(type ?? "");
  const formattedDimensions = formatDimensions(dimensions, dimensionUnit);
  const hasCustomChip = typeChip !== undefined;
  const hasType = showType && (hasCustomChip ? typeChip !== null && typeChip !== false : Boolean(typeText));
  const hasContent = Boolean((showTitle && titleText) || hasType || (showDimensions && formattedDimensions));
  const hasImages = (imageVariants && imageVariants.length > 0) || (Array.isArray(images)
    ? images.some((image) => Boolean(image.src?.trim() || image.url?.trim()))
    : Boolean(images && Object.values(images).some((image) => Boolean(image?.trim()))));

  if (!hasContent && !(showImage && hasImages)) {
    return <OpsText kind="secondary" component="span" className={className} data-test-id={testId}>{emptyText}</OpsText>;
  }

  const defaultTone = typeTone ?? TYPE_TONES[(type ?? "").trim().toUpperCase()] ?? "slate";
  const galleryTitle = titleText || "Package";

  return (
    <div className={`${styles.gridPackageDetailsCell} ${className ?? ""}`.trim()} data-test-id={testId}>
      {showImage && (
        <ProductImageGallery
          images={images}
          imageVariants={imageVariants}
          title={galleryTitle}
          displayMode="thumbnail"
          size={imageSize}
          fallbackLabel={fallbackLabel ?? (titleText.slice(0, 1) || "P")}
          className={styles.gridPackageDetailsGallery}
          testId={`${testId}-gallery`}
        />
      )}
      <span className={styles.gridPackageDetailsContent}>
        {showTitle && titleText && (
          <span className={styles.gridPackageDetailsTitleRow}>
            {titleIcon === undefined
              ? <Inventory2OutlinedIcon aria-hidden="true" className={styles.gridPackageDetailsTitleIcon} />
              : titleIcon}
            <OpsText kind="inherit" component="span" className={styles.gridPackageDetailsTitle} title={titleText}>
              {titleText}
            </OpsText>
          </span>
        )}
        {hasType && (
          <span className={styles.gridPackageDetailsChip}>
            {hasCustomChip ? typeChip : (
              <GridChip
                label={typeText}
                tone={defaultTone}
                color={typeColor ?? defaultTone}
                variant={typeVariant ?? "solid"}
                dot={typeDot}
                size="small"
                testId={`${testId}-type`}
              />
            )}
          </span>
        )}
        {showDimensions && formattedDimensions && (
          <span className={styles.gridPackageDetailsDimensions}>
            <StraightenOutlinedIcon aria-hidden="true" className={styles.gridPackageDetailsDimensionsIcon} />
            <OpsText kind="secondary" component="span" title={`${dimensionLabel}: ${formattedDimensions}`}>
              {dimensionLabel}: {formattedDimensions}
            </OpsText>
          </span>
        )}
      </span>
    </div>
  );
}

export default GridPackageDetailsCell;
