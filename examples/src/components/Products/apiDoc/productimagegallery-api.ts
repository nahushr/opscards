import type { ComponentDoc } from "../../../types";

export const productImageGalleryApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-image-gallery",
  name: "ProductImageGallery",
  description: "Shared image gallery extending OpsBaseComponentProps with reusable thumbnail, detail, and carousel layouts and variant photo inspector modals.",
  tags: ["Images", "Gallery", "Product"],
  props: [
    { name: "images", type: "OpsGalleryImageSource", required: false, description: "Gallery image records using src or url with optional alt, label, or name." },
    { name: "imageVariants", type: "readonly OpsGalleryVariantBase[]", required: false, description: "Variant galleries shown in the shared modal (with cascading Size -> Color -> Packaging, SKU, and UPC inspector)." },
    { name: "labels", type: "ProductImageGalleryLabels", required: false, default: "DEFAULT_IMAGE_GALLERY_LABELS", description: "Optional visible gallery text, fallback copy, image labels, and accessible names." },
    { name: "initialVariantId", type: "string | number", required: false, description: "Opens the modal on this variant; defaults to the first variant." },
    { name: "variantModalType", type: '"auto" | "picker" | "tabs"', required: false, default: '"auto"', description: "Modal style when clicking the gallery thumbnail." },
    { name: "title / variantLabel / productId / variantId", type: "string / string / number / number", required: false, description: "Optional identifiers and titles displayed in the gallery dialog." },
    { name: "displayMode / size / fallbackLabel", type: '"details" | "thumbnail" | "carousel" | "grid" / number / string', required: false, default: 'displayMode: "thumbnail"', description: "Layout mode, pixel size, and fallback text or initial." },
    { name: "showImageLabels / showImageCounter / showOpenGalleryButton / allowGalleryModal / showViewFullGalleryLabel / interactive", type: "boolean", required: false, default: "true", description: "Controls image labels and counter, gallery button and modal, full-gallery hint, and thumbnail interactivity." },
    { name: "onImageClick / onGalleryOpen / onGalleryClose / onVariantTabChange", type: "callbacks", required: false, description: "Callbacks fired with OpsImageClickPayload, modal open/close, and variant changes." },
    { name: "className / style / testId / disabledBgCard", type: "string / CSSProperties / string / boolean", required: false, description: "Standard root layout, inline CSS, test selector, and card frame setting." },
  ],
  dataSchema: {
    name: "ProductImageGallery props and image data",
    description: "Complete root props, image record alternatives, variant metadata, nested dimensions and image collections, label fields, and image-event payloads.",
    typescriptInterface: `export interface ProductImageGalleryProps extends OpsBaseComponentProps {
  labels?: ProductImageGalleryLabels;
  images?: OpsGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
  initialVariantId?: string | number;
  variantModalType?: "tabs" | "picker" | "auto";
  productId?: number; variantId?: number; variantLabel?: string; title?: string;
  displayMode?: "details" | "thumbnail" | "carousel" | "grid";
  size?: number; fallbackLabel?: string; showImageLabels?: boolean; showImageCounter?: boolean;
  showOpenGalleryButton?: boolean; allowGalleryModal?: boolean; showViewFullGalleryLabel?: boolean; interactive?: boolean;
  onImageClick?: (image: OpsImageClickPayload) => void;
  onGalleryOpen?: (variantId?: string | number) => void;
  onGalleryClose?: () => void;
  onVariantTabChange?: (variant: ProductGalleryVariantSource) => void;
  className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean;
}
export type OpsGalleryImageSource = Readonly<Record<string, string>> | readonly (OpsGalleryImageInput | string)[];
export interface OpsGalleryImageInput { src?: string; alt?: string; url?: string; label?: string; name?: string; key?: string; }
export interface ProductGalleryVariantSource extends Partial<CatalogVariantCore> {
  id: string | number; label: string;
  dimensions?: { length?: number; breadth?: number; height?: number; unit?: string };
  pickupLocations?: OpsStockLocationEntry[];
  previewUrl?: string; image?: string; images?: OpsGalleryImageSource; fallbackLabel?: string;
  [additionalVariantField: string]: JsonValue;
}
export interface CatalogVariantCore {
  sku?: string; upc?: string; model?: string; hsCode?: string; certificate?: string; condition?: string; taxCategory?: string;
  price?: number; pricePerUnit?: number; listPrice?: number; finalPrice?: number; discount?: number; isDiscountPercent?: boolean;
  currency?: string; currencyCountryCode?: string; amountInMinorUnits?: boolean; minorUnits?: number; currencyOptions?: CurrencyOption[]; locale?: string; timeZone?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code"; sizeLabel?: string; colorLabel?: string; color?: string; colorHex?: string;
  material?: string; length?: number; breadth?: number; height?: number; weightKgs?: number; itemModified?: boolean;
  packageType?: string; packagingLabel?: string; packageQuantity?: number; packageUnit?: string; packageLength?: number;
  packageBreadth?: number; packageHeight?: number; packageWeightKgs?: number; availableQuantity?: number; availableStock?: number;
  totalAvailableStock?: number | null; minOrderQuantity?: number; maxOrderQuantity?: number; countryOfManufacture?: string;
  dateOfManufacture?: string; expiryDate?: string; itemAvailableFrom?: string; itemAvailableFromTimezone?: string;
  isFragile?: boolean; requiresShipping?: boolean; isHazardous?: boolean; isAlcohol?: boolean; descriptionHtml?: string | null;
  modificationHtml?: string | null; notes?: string | null; warrantyInformation?: string | null; returnPolicy?: string | null; returnWindowDays?: number;
}
export interface CurrencyOption { value: string; label: string; code: string; symbol: string; name: string; flag: string; }
export interface OpsStockLocationEntry { pickupLocationId?: number; id?: string | number; locationName?: string; name?: string; quantity?: number; availableStock?: number; packageQuantity?: number | null; lastRestockDate?: string; }
export interface ProductImageGalleryLabels extends OpsProductVariantModalLabels {
  galleryTitle: string; productFallbackLabel: string; productFallbackInitial: string; noImagesMessage: string;
  imageUnavailableTemplate: string; productImagesAriaTemplate: string; openGalleryAriaTemplate: string; closeGalleryAriaTemplate: string;
  previousImageAriaLabel: string; nextImageAriaLabel: string; thumbnailsAriaLabel: string; chooseImageAriaLabel: string;
  showImageAriaTemplate: string; imageAltTemplate: string; imageCountTemplate: string; imageCollectionCountTemplate: string;
  openGalleryLabel: string; openImageAriaTemplate: string; viewFullGalleryLabel: string; additionalImageTemplate: string;
  imageTypeLabels: Readonly<Record<string, string>>; keyboardNavigationHint?: string; variantGalleryTitleTemplate?: string; variantPhotoPickerLabel?: string;
}
export interface OpsProductVariantModalLabels {
  galleryTitle: string; productFallbackLabel: string; modalTabsAriaLabel: string; previousImageAriaLabel: string; nextImageAriaLabel: string;
  chooseImageAriaLabel: string; showImageAriaTemplate: string; imageAltTemplate: string; imageCountTemplate: string;
  additionalImageTemplate: string; photoTemplate: string; fallbackTabLabel: string; fallbackTabInitial: string; closeModalLabel: string;
  imageTypeLabels: Readonly<Record<string, string>>; variantInspectorTitle: string; variantInspectorSubtitleTemplate: string;
  emptyVariantsMessage: string; unprovidedAttributeLabel: string; singleUnitPackageLabel: string; packageQuantityTemplate: string;
  colorSelectorLabel: string; sizeSelectorLabel: string; packagingSelectorLabel: string; selectPlaceholder: string;
  noSearchResultsTemplate: string; optionCountTemplate: string; availableLabel: string; noMatchLabel: string; packageUnitBadgeTemplate: string;
  packageSearchTemplate: string; colorSearchTemplate: string; sizeSearchTemplate: string; skuSearchPlaceholder: string;
  clearSkuSearchAriaLabel: string; noPhotographyTemplate: string;
}
export interface OpsImageClickPayload { key: string; label: string; url: string; index: number; }
export interface OpsBaseComponentProps { className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean; }
export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | { readonly [key: string]: JsonValue } | readonly JsonValue[];
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }`,
  },
};
