import type { RegionFormat } from "../types";
import type { CurrencyOptionsList, OpsChipSpec, OpsGalleryImageSource, OpsGalleryVariantBase } from "./common";

/** Shared catalog pricing, discount, and currency formatting fields. */
export interface CatalogPricingInfo {
  price?: number;
  pricePerUnit?: number;
  listPrice?: number;
  finalPrice?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  currency?: string;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  currencyOptions?: CurrencyOptionsList;
  locale?: string;
}

/** Shared physical & color specification attributes for a product or variant. */
export interface CatalogSpecificationInfo {
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  colorHex?: string;
  material?: string;
  length?: number;
  breadth?: number;
  height?: number;
  weightKgs?: number;
  itemModified?: boolean;
}

/** Shared packaging attributes and package dimensions for a variant or line item. */
export interface CatalogPackagingInfo {
  packageType?: string;
  packagingLabel?: string;
  packageQuantity?: number;
  packageUnit?: string;
  packageLength?: number;
  packageBreadth?: number;
  packageHeight?: number;
  packageWeightKgs?: number;
}

/** Shared inventory availability, order limits, and manufacturing/expiry dates. */
export interface CatalogAvailabilityInfo {
  availableQuantity?: number;
  availableStock?: number;
  totalAvailableStock?: number | null;
  minOrderQuantity?: number;
  maxOrderQuantity?: number;
  countryOfManufacture?: string;
  dateOfManufacture?: string;
  expiryDate?: string;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
}

/** Shared shipping and handling compliance flags. */
export interface CatalogFlagsInfo {
  isFragile?: boolean;
  requiresShipping?: boolean;
  isHazardous?: boolean;
  isAlcohol?: boolean;
}

/** Shared long-form copy, notes, and policy HTML fields. */
export interface CatalogDescriptionInfo {
  descriptionHtml?: string | null;
  modificationHtml?: string | null;
  notes?: string | null;
  warrantyInformation?: string | null;
  returnPolicy?: string | null;
  returnWindowDays?: number;
}

/** Canonical merged product/variant core model reused across pickers, line items, galleries, and detail views. */
export interface CatalogVariantCore
  extends RegionFormat,
    CatalogPricingInfo,
    CatalogSpecificationInfo,
    CatalogPackagingInfo,
    CatalogAvailabilityInfo,
    CatalogFlagsInfo,
    CatalogDescriptionInfo {
  sku?: string;
  upc?: string;
  model?: string;
  hsCode?: string;
  certificate?: string;
  condition?: string;
  taxCategory?: string;
}

/** Reusable identity summary for compact product cards, grid cells, and queue rows. */
export interface CatalogItemSummary {
  productId?: number;
  title?: string | null;
  brand?: string | null;
  sku?: string | null;
  category?: string | null;
  categories?: readonly string[];
  sizeLabel?: string | null;
  colorLabel?: string | null;
  color?: string | null;
  packagingLabel?: string | null;
  packageType?: string | null;
  variantLabel?: string | null;
  images?: OpsGalleryImageSource;
  imageVariants?: readonly OpsGalleryVariantBase[];
  chips?: readonly OpsChipSpec[];
}

/** Autocomplete suggestion item returned by catalog search endpoints. */
export interface CatalogSuggestionItem {
  id: string;
  label: string;
  brand?: string;
  category?: string;
  imageUrl?: string;
  sku?: string;
  inStock?: boolean;
}

/** Autocomplete response payload containing matching queries, items, and categories. */
export interface CatalogSuggestionsResponse {
  queries?: string[];
  items?: CatalogSuggestionItem[];
  categories?: string[];
}
