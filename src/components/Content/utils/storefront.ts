import type { Product, SortOption } from "../storefrontTypes";

export const HOST_SUFFIX = ".surge.sh";
export const asNumber = (value: number | string | undefined): number | null => {
  if (value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};
export const formatMoney = (value: number | null, currency?: string): string =>
  value === null ? "—" : `${currency?.toUpperCase() === "INR" ? "₹" : "$"}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const discountedPrice = (product: Product): number | null => {
  const price = asNumber(product.price);
  const discount = asNumber(product.discount) ?? 0;
  if (price === null) return null;
  return product.isDiscountPercent ? Math.max(0, price * (1 - discount / 100)) : Math.max(0, price - discount);
};
export const stripHtmlTags = (html: string): string => {
  let result = "";
  let cursor = 0;
  while (cursor < html.length) {
    const tagStart = html.indexOf("<", cursor);
    if (tagStart < 0) return result + html.slice(cursor);
    result += html.slice(cursor, tagStart);
    const tagEnd = html.indexOf(">", tagStart + 1);
    if (tagEnd < 0) return result;
    cursor = tagEnd + 1;
  }
  return result;
};
export const plainText = (html?: string): string => stripHtmlTags(html ?? "").replace(/\s+/g, " ").trim();
export const safeRemoteUrl = (value?: string): string | null => {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value.trim());
    if ((url.protocol !== "https:" && url.protocol !== "http:") || !url.hostname || url.username || url.password) return null;
    return url.toString();
  } catch { return null; }
};
export const safeInlineImageUrl = (value?: string): string | null => {
  const imageData = value?.trim() ?? "";
  return imageData.length <= 2_800_100 && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(imageData) ? imageData : null;
};
export const safeMailtoUrl = (value?: string): string | null => {
  const email = value?.trim() ?? "";
  const atIndex = email.indexOf("@");
  const dotIndex = email.lastIndexOf(".");
  if (atIndex <= 0 || dotIndex <= atIndex + 1 || dotIndex >= email.length - 1 || /\s/.test(email)) return null;
  for (const character of email) {
    const allowed = (character >= "a" && character <= "z") || (character >= "A" && character <= "Z") || (character >= "0" && character <= "9") || "._%+-@".includes(character);
    if (!allowed) return null;
  }
  return `mailto:${email}`;
};

const SORT_OPTIONS: SortOption[] = [
  { value: "productId", label: "Newest", direction: "desc" },
  { value: "price", label: "Price: low to high", direction: "asc" },
  { value: "price", label: "Price: high to low", direction: "desc" },
  { value: "title", label: "Name: A to Z", direction: "asc" },
  { value: "title", label: "Name: Z to A", direction: "desc" },
  { value: "discount", label: "Discount: high to low", direction: "desc" },
  { value: "weightKgs", label: "Weight: low to high", direction: "asc" },
  { value: "brand", label: "Brand: A to Z", direction: "asc" },
  { value: "createdAt", label: "Date added: newest first", direction: "desc" },
  { value: "createdAt", label: "Date added: oldest first", direction: "asc" },
];
export const getConfiguredSortOptions = (fields?: readonly string[]): SortOption[] =>
  fields?.flatMap((field) => SORT_OPTIONS.filter((option) => option.value === field)) ?? [];

export * from "../../OrderAndShipments/utils/cart";

