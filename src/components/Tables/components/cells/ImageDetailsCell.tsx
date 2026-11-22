import ImagePreviewCell from "./ImagePreviewCell";
import { GridChip } from "../../internal";
import type {
  SuperDataGridImageDetailsValue,
  SuperDataGridImageOptions,
} from "../../types";
import { asRecord } from "../../utils/predefinedCellData";
import styles from "../../styles/predefined-cells.module.css";
import type { ProductImageGalleryLabels } from "../../../Products/ProductImageGallery";

interface ImageDetailsCellProps {
  value: unknown;
  field: string;
  options?: SuperDataGridImageOptions;
  labels: ProductImageGalleryLabels;
}

function toTextList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string" && Boolean(item.trim()))
    : [];
}

function getBadgeTone(badge: string): "green" | "amber" | "slate" {
  const normalized = badge.trim().toLowerCase();
  if (normalized.startsWith("brand:")) return "green";
  if (normalized.startsWith("return window:")) return "amber";
  return "slate";
}

/** Shows a product image and its descriptive content, or a photo-only variant trigger. */
export default function ImageDetailsCell({
  value,
  field,
  options,
  labels,
}: Readonly<ImageDetailsCellProps>) {
  const details = asRecord(value) as SuperDataGridImageDetailsValue | null;
  const title = typeof details?.title === "string" ? details.title.trim() : "";
  const galleryTitle = typeof details?.galleryTitle === "string"
    ? details.galleryTitle.trim()
    : "";
  const description = typeof details?.description === "string"
    ? details.description.trim()
    : "";
  const badges = toTextList(details?.badges);
  const metadata = toTextList(details?.metadata);
  const isVariant = options?.appearance === "variant";
  if (isVariant) {
    if (!details?.images?.length) {
      return null;
    }

    return (
      <div className={styles.imageDetailsVariantPhotoOnly}>
        <ImagePreviewCell
          value={details.images}
          imageVariants={details.imageVariants ?? []}
          selectedVariantId={details.selectedImageVariantId}
          field={field}
          row={{ title: galleryTitle || title }}
          labels={labels}
          options={{
            ...options,
            titleField: "title",
            thumbnailOnly: true,
            thumbnailSize: "default",
          }}
        />
      </div>
    );
  }

  if (!title && !description && badges.length === 0 && metadata.length === 0) {
    return null;
  }

  return (
    <div className={styles.imageDetailsCell}>
      <ImagePreviewCell
        value={details?.images ?? []}
        imageVariants={details?.imageVariants ?? []}
        selectedVariantId={details?.selectedImageVariantId}
        field={field}
        row={{ title: galleryTitle || title }}
        labels={labels}
        options={{
          ...options,
          titleField: "title",
          thumbnailOnly: true,
          thumbnailSize: options?.thumbnailSize,
        }}
      />
      <div className={styles.imageDetailsContent}>
        <span className={styles.imageDetailsTitle} title={title}>
          {title}
        </span>
        {description && (
          <span className={styles.imageDetailsDescription} title={description}>
            {description}
          </span>
        )}
        {badges.length > 0 && (
          <div className={styles.imageDetailsBadges}>
            {badges.map((badge) => (
              <GridChip label={badge} tone={getBadgeTone(badge)} key={badge} />
            ))}
          </div>
        )}
        {metadata.length > 0 && (
          <div className={styles.imageDetailsMetadataList}>
            {metadata.map((item, index) => (
              <GridChip
                label={item}
                tone={item.toLowerCase().startsWith("brand:") ? "green" : item.toLowerCase().startsWith("return window:") ? "amber" : "slate"}
                key={`${item}-${index}`}
                title={item}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
