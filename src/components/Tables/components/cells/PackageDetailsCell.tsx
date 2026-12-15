import { GridPackageDetailsCell, type GridPackageDetailsCellProps } from "../../internal";
import type { SuperDataGridPackageDetailsOptions } from "../../types";
import type { ProductImageGalleryLabels } from "../../../Products/ProductImageGallery";

interface PackageDetailsCellProps {
  row: Readonly<Record<string, unknown>>;
  imageGalleryLabels: ProductImageGalleryLabels;
  options?: SuperDataGridPackageDetailsOptions;
}

const ATTACHMENT_FIELDS = [
  ["attachment1Url", "additional1"],
  ["attachment2Url", "additional2"],
  ["attachment3Url", "additional3"],
  ["attachment4Url", "additional4"],
  ["attachment5Url", "additional5"],
] as const;

function packageRecord(row: Readonly<Record<string, unknown>>): Record<string, unknown> {
  const nested = row._package;
  return nested && typeof nested === "object" && !Array.isArray(nested)
    ? nested as Record<string, unknown>
    : row as Record<string, unknown>;
}

function displayText(value: unknown): string {
  return typeof value === "string"
    ? value.trim()
    : typeof value === "number" && Number.isFinite(value)
      ? String(value)
      : "";
}

function getImages(record: Readonly<Record<string, unknown>>, row: Readonly<Record<string, unknown>>) {
  const fields = ATTACHMENT_FIELDS.flatMap(([field, key]) => {
    const value = record[field] ?? row[field];
    return typeof value === "string" && value.trim()
      ? [{ src: value.trim(), key }]
      : [];
  });
  if (fields.length) return fields;

  const supplied = record.images ?? row.images;
  if (Array.isArray(supplied)) {
    return supplied.flatMap((image, index) => {
      const key = `additional${index + 1}`;
      if (typeof image === "string" && image.trim()) return [{ src: image.trim(), key }];
      if (!image || typeof image !== "object" || Array.isArray(image)) return [];
      const item = image as Record<string, unknown>;
      const src = displayText(item.src ?? item.url);
      return src ? [{ src, alt: displayText(item.alt ?? item.label) || undefined, key: displayText(item.key) || key }] : [];
    });
  }
  if (supplied && typeof supplied === "object") {
    return Object.entries(supplied as Record<string, unknown>).flatMap(([label, value]) => {
      const src = displayText(value);
      return src ? [{ src, alt: label }] : [];
    });
  }
  return undefined;
}

function displayType(value: unknown, labels: Readonly<Record<string, string>> = {}): string {
  const raw = displayText(value);
  if (!raw) return "";
  const normalized = raw.toUpperCase();
  return labels[normalized] ?? normalized.toLowerCase().replace(/[_-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function PackageDetailsCell({
  row,
  imageGalleryLabels,
  options = {},
}: Readonly<PackageDetailsCellProps>) {
  const record = packageRecord(row);
  const title = displayText(record.packageName ?? row.packageName);
  const rawType = record.packageType ?? row.packageType;
  const typeKey = displayText(rawType).toUpperCase();
  const length = record.length ?? row.length;
  const width = record.breadth ?? record.width ?? row.breadth ?? row.width;
  const height = record.height ?? row.height;
  const hasDimensions = length != null || width != null || height != null;
  const rawPrice = record.pricePerUnit ?? record.price ?? row.pricePerUnit ?? row.price;
  const price = typeof rawPrice === "number" && Number.isFinite(rawPrice) ? rawPrice : undefined;
  const currency = displayText(record.currency ?? row.currency) || undefined;
  const locale = displayText(record.locale ?? row.locale) || "en-US";
  const rawWeight = record.maxWeight ?? record.weight ?? row.maxWeight ?? row.weight;
  const weight = typeof rawWeight === "number" && Number.isFinite(rawWeight) ? rawWeight : undefined;
  const weightUnit = displayText(record.weightUnit ?? row.weightUnit) || undefined;
  const rawCapacity = record.capacity ?? row.capacity;
  const capacity = typeof rawCapacity === "number" && Number.isFinite(rawCapacity) ? rawCapacity : undefined;
  const capacityUnit = displayText(record.capacityUnit ?? row.capacityUnit) || undefined;

  const images = getImages(record, row);
  const props: GridPackageDetailsCellProps = {
    imageGalleryLabels,
    title: title || undefined,
    images,
    type: displayType(rawType, options.typeLabels) || undefined,
    typeColor: options.typeColors?.[typeKey],
    typeVariant: options.typeVariant,
    typeTone: packageTypeTone(typeKey),
    dimensions: hasDimensions ? {
      length: length == null ? undefined : displayText(length),
      width: width == null ? undefined : displayText(width),
      height: height == null ? undefined : displayText(height),
      unit: options.dimensionUnit ?? (displayText(record.dimensionUnit ?? row.dimensionUnit) || "cm"),
    } : undefined,
    dimensionLabel: options.dimensionLabel,
    labels: options.labels,
    price,
    currency,
    locale,
    weight,
    weightUnit,
    capacity,
    capacityUnit,
    fallbackTitle: options.fallbackTitle,
    fallbackLabel: options.fallbackLabel,
    emptyText: options.emptyText,
    imageSize: options.imageSize,
    showImage: options.showImage,
    showTitle: options.showTitle,
    showType: options.showType,
    showDimensions: options.showDimensions,
    showMetricCards: options.showMetricCards,
  };

  return <GridPackageDetailsCell {...props} />;
}

function packageTypeTone(type: string): GridPackageDetailsCellProps["typeTone"] {
  switch (type) {
    case "STANDARD": return "cyan";
    case "FRAGILE": return "rose";
    case "OVERSIZED": return "purple";
    case "ENVELOPE": return "teal";
    case "BOX": return "cyan";
    case "TUBE": return "indigo";
    case "CUSTOM": return "green";
    default: return "slate";
  }
}
