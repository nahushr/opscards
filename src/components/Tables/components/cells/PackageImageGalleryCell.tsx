import { GridPackageDetailsCell } from "../../internal";
import type { SuperDataGridRow } from "../../types";
import type { ProductImageGalleryLabels } from "../../../Products/ProductImageGallery";

interface PackageImageGalleryCellProps {
  row: SuperDataGridRow;
  imageGalleryLabels: ProductImageGalleryLabels;
  thumbnailOnly?: boolean;
}

const ATTACHMENT_FIELDS = [
  ["attachment1Url", "additional1"],
  ["attachment2Url", "additional2"],
  ["attachment3Url", "additional3"],
  ["attachment4Url", "additional4"],
  ["attachment5Url", "additional5"],
] as const;

function recordOf(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function text(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
}

/** Compatibility adapter; package photos and modal use the shared OpsCards gallery. */
export default function PackageImageGalleryCell({
  row,
  imageGalleryLabels,
  thumbnailOnly = false,
}: Readonly<PackageImageGalleryCellProps>) {
  const record = row as Record<string, unknown>;
  const packageRecord = recordOf(record._package) ?? record;
  const title = text(packageRecord.packageName ?? record.packageName);
  const images = ATTACHMENT_FIELDS.flatMap(([field, key]) => {
    const src = text(packageRecord[field] ?? record[field]);
    return src ? [{ src, key }] : [];
  });

  return (
    <GridPackageDetailsCell
      imageGalleryLabels={imageGalleryLabels}
      title={title || undefined}
      images={images}
      showTitle={!thumbnailOnly}
      showType={false}
      showDimensions={false}
      imageSize={64}
      fallbackLabel={title.slice(0, 1) || undefined}
      testId="grid-package-image-gallery-cell"
    />
  );
}
