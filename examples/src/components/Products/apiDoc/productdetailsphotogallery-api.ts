import type { ComponentDoc } from "../../../types";

export const productDetailsPhotoGalleryApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-details-photo-gallery",
  name: "ProductDetailsPhotoGallery",
  description: "Details-mode photo gallery extending ProductImageGalleryProps with variant Size, Color (swatch), and Packaging chips above the image grid.",
  tags: ["Images", "Gallery", "ViewDetails"],
  props: [
    { name: "images", type: "OpsGalleryImageSource", required: false, description: "Optional ordered URL strings, image records, or a named image-to-URL record." },
    { name: "imageVariants", type: "readonly ProductGalleryVariantSource[]", required: false, description: "Variant records that provide a label, id, attributes, and their own image collection." },
    { name: "labels", type: "ProductImageGalleryLabels", required: false, default: "DEFAULT_IMAGE_GALLERY_LABELS", description: "All gallery, variant inspector, fallback, and accessibility copy." },
    { name: "sizeLabel / colorLabel / color / packageType", type: "string", required: false, description: "Optional variant labels and CSS color value rendered as chips above the gallery." },
    { name: "displayMode / size / fallbackLabel", type: '"details" | "thumbnail" | "carousel" | "grid" / number / string', required: false, description: "Gallery mode, pixel size, and fallback text. This wrapper always renders the `details` mode." },
    { name: "showImageLabels / showImageCounter / interactive", type: "boolean", required: false, default: "true", description: "Controls image labels, thumbnail counter, and gallery interactivity." },
    { name: "allowGalleryModal / showOpenGalleryButton / showViewFullGalleryLabel", type: "boolean", required: false, default: "true", description: "Controls the modal and its trigger/caption. This wrapper forces these three values off." },
    { name: "productId / variantId / initialVariantId", type: "number / number / string | number", required: false, description: "Product and variant identifiers; initialVariantId selects the initially shown variant." },
    { name: "onImageClick / onGalleryOpen / onGalleryClose / onVariantTabChange", type: "callbacks", required: false, description: "Image event payload, opened variant id, close event, and selected variant record." },
    { name: "className / style / testId / disabledBgCard", type: "string / CSSProperties / string / boolean", required: false, default: 'testId: "product-details-photo-gallery"', description: "Root layout, inline CSS, test selector, and outer card frame setting." },
  ],
  dataSchema: {
    name: "ProductDetailsPhotoGallery props and nested image data",
    description: "Complete root prop tree, image alternatives, variant attributes, formatting options, gallery labels, and primitive event fields.",
    typescriptInterface: `// ProductDetailsPhotoGallery uses the same image and label contracts as ProductImageGallery.
// Callback-valued props are functions in the live data tree; they are not JSON values.

export interface ProductDetailsPhotoGalleryProps extends OpsBaseComponentProps {
  labels?: ProductImageGalleryLabels;
  images?: OpsGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
  initialVariantId?: string | number;
  variantModalType?: "tabs" | "picker" | "auto";
  productId?: number;
  variantId?: number;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  packageType?: string;
  displayMode?: "details" | "thumbnail" | "carousel" | "grid";
  size?: number;
  fallbackLabel?: string;
  showImageLabels?: boolean;
  showImageCounter?: boolean;
  showOpenGalleryButton?: boolean;
  allowGalleryModal?: boolean;
  showViewFullGalleryLabel?: boolean;
  interactive?: boolean;
  onImageClick?: (image: OpsImageClickPayload) => void;
  onGalleryOpen?: (variantId?: string | number) => void;
  onGalleryClose?: () => void;
  onVariantTabChange?: (variant: ProductGalleryVariantSource) => void;
  className?: string;
  style?: CSSProperties;
  testId?: string;
  disabledBgCard?: boolean;
}

export type OpsGalleryImageSource = Readonly<Record<string, string>> | readonly (OpsGalleryImageInput | string)[];
export interface OpsGalleryImageInput {
  src?: string; alt?: string; url?: string; label?: string; name?: string; key?: string;
}
export interface ProductGalleryVariantSource extends Partial<CatalogVariantCore> {
  id: string | number;
  label: string;
  dimensions?: { length?: number; breadth?: number; height?: number; unit?: string };
  pickupLocations?: readonly OpsStockLocationEntry[];
  previewUrl?: string;
  image?: string;
  images?: OpsGalleryImageSource;
  fallbackLabel?: string;
  [additionalVariantField: string]: JsonValue;
}

export interface CatalogVariantCore extends RegionFormat, CatalogPricingInfo, CatalogSpecificationInfo,
  CatalogPackagingInfo, CatalogAvailabilityInfo, CatalogFlagsInfo, CatalogDescriptionInfo {
  sku?: string; upc?: string; model?: string; hsCode?: string; certificate?: string;
  condition?: string; taxCategory?: string;
}
export interface RegionFormat { locale?: string; timeZone?: string; currencyDisplay?: "symbol" | "narrowSymbol" | "code"; }
export interface CatalogPricingInfo {
  price?: number; pricePerUnit?: number; listPrice?: number; finalPrice?: number; discount?: number;
  isDiscountPercent?: boolean; currency?: string; currencyCountryCode?: string; amountInMinorUnits?: boolean;
  minorUnits?: number; currencyOptions?: CurrencyOption[]; locale?: string;
}
export interface CurrencyOption { value: string; label: string; code: string; symbol: string; name: string; flag: string; }
export interface CatalogSpecificationInfo {
  sizeLabel?: string; colorLabel?: string; color?: string; colorHex?: string; material?: string;
  length?: number; breadth?: number; height?: number; weightKgs?: number; itemModified?: boolean;
}
export interface CatalogPackagingInfo {
  packageType?: string; packagingLabel?: string; packageQuantity?: number; packageUnit?: string;
  packageLength?: number; packageBreadth?: number; packageHeight?: number; packageWeightKgs?: number;
}
export interface CatalogAvailabilityInfo {
  availableQuantity?: number; availableStock?: number; totalAvailableStock?: number | null;
  minOrderQuantity?: number; maxOrderQuantity?: number; countryOfManufacture?: string;
  dateOfManufacture?: string; expiryDate?: string; itemAvailableFrom?: string; itemAvailableFromTimezone?: string;
}
export interface CatalogFlagsInfo { isFragile?: boolean; requiresShipping?: boolean; isHazardous?: boolean; isAlcohol?: boolean; }
export interface CatalogDescriptionInfo {
  descriptionHtml?: string | null; modificationHtml?: string | null; notes?: string | null;
  warrantyInformation?: string | null; returnPolicy?: string | null; returnWindowDays?: number;
}
export interface ProductImageGalleryLabels extends OpsProductVariantModalLabels {
  galleryTitle: string; productFallbackLabel: string; productFallbackInitial: string; noImagesMessage: string;
  imageUnavailableTemplate: string; productImagesAriaTemplate: string; openGalleryAriaTemplate: string;
  closeGalleryAriaTemplate: string; previousImageAriaLabel: string; nextImageAriaLabel: string;
  thumbnailsAriaLabel: string; chooseImageAriaLabel: string; showImageAriaTemplate: string;
  imageAltTemplate: string; imageCountTemplate: string; imageCollectionCountTemplate: string;
  openGalleryLabel: string; openImageAriaTemplate: string; viewFullGalleryLabel: string; additionalImageTemplate: string;
  imageTypeLabels: Readonly<Record<string, string>>; keyboardNavigationHint?: string;
  variantGalleryTitleTemplate?: string; variantPhotoPickerLabel?: string;
}
export interface OpsProductVariantModalLabels {
  galleryTitle: string; productFallbackLabel: string; modalTabsAriaLabel: string;
  previousImageAriaLabel: string; nextImageAriaLabel: string; chooseImageAriaLabel: string;
  showImageAriaTemplate: string; imageAltTemplate: string; imageCountTemplate: string; additionalImageTemplate: string;
  photoTemplate: string; fallbackTabLabel: string; fallbackTabInitial: string; closeModalLabel: string;
  imageTypeLabels: Readonly<Record<string, string>>; variantInspectorTitle: string;
  variantInspectorSubtitleTemplate: string; emptyVariantsMessage: string; unprovidedAttributeLabel: string;
  singleUnitPackageLabel: string; packageQuantityTemplate: string; colorSelectorLabel: string;
  sizeSelectorLabel: string; packagingSelectorLabel: string; selectPlaceholder: string;
  noSearchResultsTemplate: string; optionCountTemplate: string; availableLabel: string; noMatchLabel: string;
  packageUnitBadgeTemplate: string; packageSearchTemplate: string; colorSearchTemplate: string;
  sizeSearchTemplate: string; skuSearchPlaceholder: string; clearSkuSearchAriaLabel: string; noPhotographyTemplate: string;
}
export interface OpsImageClickPayload { key: string; label: string; url: string; index: number; }
export interface OpsStockLocationEntry { pickupLocationId?: number; id?: string | number; locationName?: string; name?: string; quantity?: number; availableStock?: number; packageQuantity?: number | null; lastRestockDate?: string; }
export interface OpsBaseComponentProps { className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean; }
export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | { readonly [key: string]: JsonValue } | readonly JsonValue[];
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }`,
  },
};
