import type {
  SuperDataGridCurrencyOptions,
  SuperDataGridImageOptions,
  SuperDataGridProductImage,
} from "../types";

export const SUPER_DATA_GRID_PRODUCT_IMAGE_FIELDS = [
  { field: "mainImageUrl" },
  { field: "topImageUrl" },
  { field: "bottomImageUrl" },
  { field: "frontImageUrl" },
  { field: "backImageUrl" },
  { field: "rightImageUrl" },
  { field: "leftImageUrl" },
  { field: "detailsImageUrl" },
  { field: "defectImageUrl" },
  { field: "additionalImage1Url" },
  { field: "additionalImage2Url" },
  { field: "additionalImage3Url" },
] as const;

export function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function firstText(value: unknown, keys: readonly string[]): string {
  const record = asRecord(value);
  if (!record) return typeof value === "string" || typeof value === "number"
    ? String(value).trim()
    : "";
  for (const key of keys) {
    const candidate = record[key];
    if (typeof candidate === "string" || typeof candidate === "number") {
      const text = String(candidate).trim();
      if (text) return text;
    }
  }
  return "";
}

export function parseDateValue(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const record = asRecord(value);
  const candidate = record
    ? record.date ?? record.dateTime ?? record.timestamp ?? record.value
    : value;
  let date: Date | null = null;
  if (candidate instanceof Date) {
    date = candidate;
  } else if (typeof candidate === "number" || typeof candidate === "string") {
    date = new Date(candidate);
  }
  return date && !Number.isNaN(date.getTime()) ? date : null;
}

export function getCurrencyAmount(
  value: unknown,
  options: SuperDataGridCurrencyOptions = {},
): number | null {
  const record = asRecord(value);
  const rawAmount = record?.amount ?? record?.value ?? value;
  let amount = Number.NaN;
  if (typeof rawAmount === "number") {
    amount = rawAmount;
  } else if (typeof rawAmount === "string" && rawAmount.trim()) {
    amount = Number(rawAmount.replace(/,/g, ""));
  }
  if (!Number.isFinite(amount)) return null;

  const amountInMinorUnits =
    record?.amountInMinorUnits === true ||
    options.amountInMinorUnits === true;
  const minorUnits = Number.isInteger(record?.minorUnits)
    ? Number(record?.minorUnits)
    : options.minorUnits ?? 2;
  return amountInMinorUnits ? amount / 10 ** minorUnits : amount;
}

export function getCurrencyCode(
  value: unknown,
  defaultCurrencyCode: string,
  options: SuperDataGridCurrencyOptions = {},
  row?: unknown,
): string {
  const record = asRecord(value);
  const rowRecord = asRecord(row);
  const rowCurrency = options.currencyField
    ? rowRecord?.[options.currencyField]
    : undefined;
  const currency = record?.currency ?? record?.currencyCode ?? rowCurrency ?? options.currency ?? defaultCurrencyCode;
  return typeof currency === "string" && currency.trim()
    ? currency.trim().toUpperCase()
    : defaultCurrencyCode.trim().toUpperCase();
}

export function getImageParts(
  value: unknown,
  options: SuperDataGridImageOptions = {},
): { src: string; alt: string; label: string } {
  const first = getProductImages(value, options)[0];
  return first
    ? { src: first.url, alt: first.alt, label: first.label ?? "" }
    : {
        src: "",
        alt: options.thumbnailAlt ?? "",
        label: "",
      };
}

export function getProductImages(
  value: unknown,
  options: SuperDataGridImageOptions = {},
): Array<SuperDataGridProductImage & { alt: string }> {
  const record = asRecord(value);
  let source: unknown[] | null = null;
  if (Array.isArray(value)) {
    source = value;
  } else if (Array.isArray(record?.images)) {
    source = record.images;
  }
  const result: Array<SuperDataGridProductImage & { alt: string }> = [];
  const seen = new Set<string>();

  const append = (candidate: unknown, fallbackLabel = "") => {
    const imageRecord = asRecord(candidate);
    let url = "";
    if (imageRecord) {
      url = firstText(imageRecord, ["url", "src", "imageUrl", "image", "photo"]);
    } else if (typeof candidate === "string") {
      url = candidate.trim();
    }
    if (!url || seen.has(url)) return;
    seen.add(url);
    const label = firstText(imageRecord, [options.labelField ?? "label", "label", "name", "title"]) || fallbackLabel;
    const alt = firstText(imageRecord, [options.altField ?? "alt", "alt", "title"]) || label || options.thumbnailAlt || "";
    result.push({ url, label, alt });
  };

  if (source) {
    source.forEach((candidate) => append(candidate));
  } else if (record) {
    SUPER_DATA_GRID_PRODUCT_IMAGE_FIELDS.forEach(({ field }) => {
      append(record[field], options.imageFieldLabels?.[field] ?? "");
    });
    if (result.length === 0) append(record);
  } else {
    append(value);
  }

  return result;
}
