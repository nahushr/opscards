import { GridProductDetailsCell, type GridProductDetailsData } from "../../internal";
import type {
  SuperDataGridImageDetailsValue,
  SuperDataGridProductDetailsOptions,
  SuperDataGridRow,
} from "../../types";
import type { ProductImageGalleryLabels } from "../../../Product/ProductImageGallery";

interface ProductDetailsCellProps {
  value: unknown;
  row: SuperDataGridRow;
  imageGalleryLabels: ProductImageGalleryLabels;
  options?: SuperDataGridProductDetailsOptions;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function getText(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value).trim() : "";
}

function getBrand(details: SuperDataGridImageDetailsValue, row: Record<string, unknown>): string {
  const metadataBrand = details.metadata?.find((item) => item.trim().toLowerCase().startsWith("brand:"));
  const nestedProduct = asRecord(row.product);
  return getText(row.brand ?? nestedProduct?.brand)
    || metadataBrand?.replace(/^\s*brand:\s*/i, "").trim()
    || "";
}

function getCategories(details: SuperDataGridImageDetailsValue, row: Record<string, unknown>): readonly string[] {
  if (details.badges?.length) return details.badges;
  const category = row.category ?? asRecord(row.product)?.category;
  if (typeof category === "string") return [category];
  const record = asRecord(category);
  const path = getText(record?.fullPath ?? record?.name);
  return path ? [path] : [];
}

/** Bridges SuperDataGrid product values to the shared, cardless OpsCards renderer. */
export default function ProductDetailsCell({
  value,
  row,
  imageGalleryLabels,
  options,
}: Readonly<ProductDetailsCellProps>): JSX.Element {
  const record = asRecord(value) as SuperDataGridImageDetailsValue | undefined;
  const rowRecord = row as Record<string, unknown>;
  const productId = Number(rowRecord.productId ?? asRecord(rowRecord.product)?.productId) || undefined;
  const imageVariants = record?.imageVariants?.map((variant) => ({
    id: variant.id,
    label: variant.label,
    fallbackLabel: variant.fallbackLetter,
    images: variant.images.map((image) => ({ src: image.url, alt: image.alt ?? image.label, label: image.label })),
  }));
  const data: GridProductDetailsData = {
    productId,
    title: record?.title ?? getText(rowRecord.title ?? asRecord(rowRecord.product)?.title),
    brand: record ? getBrand(record, rowRecord) : getText(rowRecord.brand ?? asRecord(rowRecord.product)?.brand),
    categories: record ? getCategories(record, rowRecord) : getCategories({}, rowRecord),
    images: record?.images?.map((image) => ({ src: image.url, alt: image.alt ?? image.label, label: image.label })),
    imageVariants,
  };

  return (
    <GridProductDetailsCell
      data={data}
      imageGalleryLabels={imageGalleryLabels}
      imageSize={options?.imageSize}
      categoryColor={options?.categoryColor}
      brandColor={options?.brandColor}
      showImage={options?.showImage}
      showTitle={options?.showTitle}
      showCategories={options?.showCategories}
      showBrand={options?.showBrand}
    />
  );
}
