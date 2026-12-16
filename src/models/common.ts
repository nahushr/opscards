import type { CSSProperties, ReactNode } from "react";
import type { GridChipTone, GridChipVariant } from "../components/Grid/GridChip";
import type { CurrencyNumberInputProps } from "../components/Primitives";
import type { ProductImageGalleryLabels } from "./product";
import type { ProductImage, RegionFormat } from "../types";
import type { CatalogVariantCore } from "./catalog";

export type CurrencyOptionsList = CurrencyNumberInputProps["currencyOptions"];

/** Standard layout and testability props shared across OpsCards components. */
export interface OpsBaseComponentProps {
  className?: string;
  style?: CSSProperties;
  testId?: string;
  /** Hide the outer white background card frame. */
  disabledBgCard?: boolean;
}

/** Prop-driven title/value row used by read-only View* components. */
export interface OpsViewDetailField {
  id?: string | number;
  title: ReactNode;
  value: ReactNode;
  /** Optional semantic icon key or custom icon node. */
  icon?: ReactNode | string;
}

/** Optional cardless detail rows shared by read-only View* components. */
export interface OpsViewFieldsProps extends OpsBaseComponentProps {
  detailFields?: readonly OpsViewDetailField[];
}

/** Standard interaction-state flags for editable or async components. */
export interface OpsInteractiveProps {
  disabled?: boolean;
  loading?: boolean;
}

/** Generic selectable option shared by dropdowns, filters, and form schemas. */
export interface OpsOption<TValue = string | number> {
  value: TValue;
  label: string;
  color?: string;
  disabled?: boolean;
  [key: string]: unknown;
}

/** Caller-controlled pill chip rendered via GridChip. */
export interface OpsChipSpec {
  text?: string;
  label?: string;
  color?: string;
  tone?: GridChipTone;
  variant?: GridChipVariant;
}

/** Locale, timezone, and currency display formatting options. */
export type OpsRegionFormat = RegionFormat;

/** Extended currency precision & flag metadata shared across catalog items and line items. */
export interface OpsCurrencyMetadata {
  currency?: string;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  currencyOptions?: CurrencyOptionsList;
}

/** Standard payload emitted when a user clicks an image or gallery thumbnail. */
export interface OpsImageClickPayload {
  key: string;
  label: string;
  url: string;
  index: number;
}

/** Flexible image item accepted by ProductImageGallery and detail galleries. */
export interface OpsGalleryImageInput extends Partial<ProductImage> {
  url?: string;
  label?: string;
  name?: string;
  key?: string;
}

export type OpsGalleryImageSource =
  | Readonly<Record<string, string>>
  | readonly (OpsGalleryImageInput | string)[];

export type OpsGalleryDisplayMode = "details" | "thumbnail" | "carousel" | "grid";

/** Reusable variant media and attribute entry for galleries and pickers. */
export interface OpsGalleryVariantBase extends Partial<CatalogVariantCore> {
  id: string | number;
  label: string;
  dimensions?: { length?: number; breadth?: number; height?: number; unit?: string };
  pickupLocations?: any[];
  previewUrl?: string;
  image?: string;
  images?: OpsGalleryImageSource;
  fallbackLabel?: string;
  [key: string]: any;
}

/** Shared image-gallery copy and interaction callbacks across card and detail components. */
export interface OpsImageGalleryCallbacks<TItem = unknown> {
  imageGalleryLabels?: ProductImageGalleryLabels;
  onImageClick?: (image: OpsImageClickPayload, item?: TItem) => void;
}

/** Shared warranty and return-policy modal/action callbacks. */
export interface OpsPolicyCallbacks<TItem = unknown> {
  onWarrantyClick?: (warrantyInformation?: string | null, item?: TItem) => void;
  onReturnPolicyClick?: (returnPolicy?: string | null, returnWindowDays?: number, item?: TItem) => void;
  onPolicyClose?: (policyId: "warranty" | "returns") => void;
}

/** Reusable location stock entry across inventory, product, and package views. */
export interface OpsStockLocationEntry {
  pickupLocationId?: number;
  id?: string | number;
  locationName?: string;
  name?: string;
  quantity?: number;
  availableStock?: number;
  packageQuantity?: number | null;
  lastRestockDate?: string;
}

/** Shared server-side search/pagination parameters. */
export interface OpsSearchRequestOptions {
  page: number;
  limit: number;
  pageSize?: number;
  filter?: string;
}

/** Props shared by components displaying optional header/custom icon overrides. */
export interface OpsIconOverridesProps {
  icons?: Partial<Record<string, ReactNode | string>>;
}

/** Shared postal/fulfillment/billing address model reused across Customer, Orders, Payments, PickupLocations, and User modules. */
export interface OpsAddress {
  addressId?: number | string;
  nickName?: string;
  nameOnAddress?: string;
  streetAddress?: string;
  streetAddress2?: string;
  streetAddress3?: string;
  landmark?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  phoneOnAddress?: string;
  emailOnAddress?: string;
  addressType?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
  isDefault?: boolean;
  isPrimary?: boolean;
  isActive?: boolean;
}
