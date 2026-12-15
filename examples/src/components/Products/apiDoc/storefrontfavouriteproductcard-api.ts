import type { ComponentDoc } from "../../../types";

export const storefrontFavouriteProductCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "storefront-favourite-product-card",
  name: "StorefrontFavouriteProductCard",
  description: "Customer-facing wishlist card with product media, variant metadata, cart actions, and expandable product details.",
  tags: ["Wishlist", "Favourites", "Storefront", "SubDetails"],
  props: [
    { name: "product / items", type: "Product / readonly StorefrontFavouriteProductItem[]", required: false, description: "Single product or a list of fully configured favourite items." },
    { name: "labels / productDetailsLabels", type: "StorefrontFavouriteProductCardLabels / ProductSubDetailsComponentLabels", required: true, description: "All card copy and all labels used by the expanded product-details panel." },
    { name: "inventoryDialog", type: "PickupLocationInventoryDialogOptions", required: false, description: "Configures the location-scoped Products and Packages modal in expanded inventory details." },
    { name: "imageUrl / images / imageVariants / imageGalleryLabels", type: "string | null / OpsGalleryImageSource / ProductGalleryVariantSource[] / ProductImageGalleryLabels", required: false, description: "Optional primary image, image list, per-variant images, and gallery copy." },
    { name: "priceLabel / originalPriceLabel / stockState", type: "string / string | null / 'in-stock' | 'low-stock' | 'out-of-stock'", required: false, description: "Display price strings and inventory status." },
    { name: "currentInCart / maxQuantity / chips", type: "number / number / OpsChipSpec[]", required: false, description: "Current cart units, maximum purchasable units, and root-level chips." },
    { name: "moveToCartIcon / moveToCartLabel", type: "ReactNode / string", required: false, description: "Optional icon and action label overrides." },
    { name: "onMoveToCart / onRemove", type: "callbacks", required: true, description: "Required callbacks to move a favourite to the cart or remove it." },
    { name: "onQuantityChange", type: "callback", required: false, description: "Optional callback for cart quantity changes." },
    { name: "onImageClick / onWarrantyClick / onReturnPolicyClick / onPolicyClose", type: "callbacks", required: false, description: "Gallery event and policy modal handlers." },
    { name: "className / style / testId / disabledBgCard", type: "string / CSSProperties / string / boolean", required: false, description: "Root layout and test attributes." },
  ],
  dataSchema: {
    name: "StorefrontFavouriteProductCard props and product payload",
    description: "Full props tree through product, variant, location, image, label, chip, pricing, and policy fields. Primitive fields use string, number, boolean, or null; event handlers are functions rather than JSON values.",
    typescriptInterface: `export type StorefrontFavouriteProductCardProps = OpsBaseComponentProps & OpsPolicyCallbacks<StorefrontFavouriteProductItem> & {
  product?: StorefrontProduct;
  items?: readonly StorefrontFavouriteProductItem[];
  labels: StorefrontFavouriteProductCardLabels;
  productDetailsLabels: ProductSubDetailsComponentLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  imageUrl?: string | null;
  images?: OpsGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
  imageGalleryLabels?: ProductImageGalleryLabels;
  priceLabel?: string;
  originalPriceLabel?: string | null;
  stockState?: "in-stock" | "low-stock" | "out-of-stock";
  currentInCart?: number;
  maxQuantity?: number;
  chips?: readonly OpsChipSpec[];
  moveToCartIcon?: ReactNode;
  moveToCartLabel?: string;
  onMoveToCart: (item?: StorefrontFavouriteProductItem) => void;
  onRemove: (item?: StorefrontFavouriteProductItem) => void;
  onQuantityChange?: (quantity: number, item?: StorefrontFavouriteProductItem) => void;
  onImageClick?: (image: OpsImageClickPayload, item?: StorefrontFavouriteProductItem) => void;
};

export interface StorefrontFavouriteProductItem {
  product: StorefrontProduct;
  imageUrl?: string | null;
  images?: OpsGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
  priceLabel: string;
  originalPriceLabel?: string | null;
  stockState: "in-stock" | "low-stock" | "out-of-stock";
  currentInCart: number;
  maxQuantity: number;
  chips?: readonly OpsChipConfig[];
  testId?: string;
}

export interface StorefrontProduct {
  productId: number;
  title?: string;
  descriptionHtml?: string;
  brand?: string;
  color?: string;
  colorLabel?: string;
  condition?: string;
  sizeLabel?: string;
  packageType?: string;
  packagingLabel?: string;
  countryOfManufacture?: string;
  model?: string;
  upc?: string;
  price?: number | string;
  currency?: string;
  discount?: number | string;
  isDiscountPercent?: boolean;
  itemModified?: boolean;
  isAlcohol?: boolean;
  isHazardous?: boolean;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
  length?: number | string;
  breadth?: number | string;
  height?: number | string;
  weightKgs?: number | string;
  categoryPath?: string;
  mainImageUrl?: string;
  imageUrls?: string[];
  images?: readonly StorefrontProductImage[] | Readonly<Record<string, string>>;
  imageVariants?: readonly ProductGalleryVariantSource[];
  availableQuantity?: number | null;
  taxCategory?: string;
  sku?: string;
  hsCode?: string;
  certificate?: string;
  expiryDate?: string;
  dateOfManufacture?: string;
  modificationHtml?: string;
  isFragile?: boolean;
  minOrderQuantity?: number;
  maxOrderQuantity?: number;
  requiresShipping?: boolean;
  warrantyInformation?: string;
  returnPolicy?: string;
  returnWindowDays?: number;
  notes?: string;
  returnPolicies?: StorefrontProductReturnPolicy[];
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: StorefrontProductPickupLocation[];
  category?: StorefrontProductCategory;
  variants?: StorefrontProductVariant[];
}
export interface StorefrontProductImage { url?: string; src?: string; label?: string; alt?: string; }
export interface StorefrontProductReturnPolicy {
  productReturnPolicyId?: number; returnPolicy?: string; returnWindowDays?: number; effectiveDate?: string;
}
export interface StorefrontProductPickupLocation {
  pickupLocation?: { pickupLocationId?: number; addressNickName?: string };
  availableStock?: number; packageQuantity?: number | null;
}
export interface StorefrontProductCategory { categoryId?: number; name?: string; notes?: string; fullPath?: string; }
export interface StorefrontProductVariant {
  productVariantId: number; isDeleted?: boolean; productId?: number; sizeLabel?: string; availableQuantity?: number;
  packageType?: string; packagingLabel?: string;
  descriptionHtml?: string; notes?: string; color?: string; colorLabel?: string; certificate?: string; sku?: string;
  hsCode?: string; expiryDate?: string; dateOfManufacture?: string; condition?: string; countryOfManufacture?: string;
  model?: string; itemModified?: boolean; isAlcohol?: boolean; isHazardous?: boolean; upc?: string; modificationHtml?: string;
  price?: number | string; currency?: string; discount?: number | string; isDiscountPercent?: boolean;
  pickupLocationQuantities?: Record<number, number>; pickupLocations?: StorefrontProductPickupLocation[];
  length?: number | string; breadth?: number | string; height?: number | string; weightKgs?: number | string;
  itemAvailableFrom?: string; itemAvailableFromTimezone?: string; images?: Readonly<Record<string, string>>;
}

export interface ProductGalleryVariantSource extends Partial<CatalogVariantCore> {
  id: string | number; label: string;
  dimensions?: { length?: number; breadth?: number; height?: number; unit?: string };
  pickupLocations?: readonly OpsStockLocationEntry[]; previewUrl?: string; image?: string; images?: OpsGalleryImageSource;
  fallbackLabel?: string; [additionalVariantField: string]: JsonValue;
}
export interface OpsGalleryImageInput { src?: string; alt?: string; url?: string; label?: string; name?: string; key?: string; }
export type OpsGalleryImageSource = Readonly<Record<string, string>> | readonly (OpsGalleryImageInput | string)[];

export interface StorefrontFavouriteProductCardLabels {
  fallbackProductTitleTemplate: string; fallbackImageInitial: string; savedImageCaption: string;
  inStockLabel: string; lowStockLabel: string; outOfStockLabel: string; onlyLeftTemplate: string;
  discountPercentTemplate: string; discountAmountTemplate: string; discountAriaLabelTemplate: string;
  mainImageLabel: string; imageNumberTemplate: string; variantFallbackTemplate: string;
  pickupLocationIndexTemplate: string; pickupLocationIdTemplate: string; variantInformationLabel: string;
  skuLabel: string; certificateLabel: string; hsCodeLabel: string; countryLabel: string; conditionLabel: string;
  conditionLabels: Readonly<Record<string, string>>; dateOfManufactureLabel: string; expiryDateLabel: string;
  availableFromLabel: string; availableQuantityLabel: string; dimensionsLabel: string; weightLabel: string;
  colorValueLabel: string; modelAndUpcLabel: string; modifiedLabel: string; alcoholLabel: string;
  hazardousMaterialLabel: string; dimensionUnit: string; weightUnit: string; booleanTrueLabel: string;
  booleanFalseLabel: string; variantValuesSeparator: string; modelAndUpcSeparator: string;
  outOfStockActionLabel: string; maximumInCartActionLabel: string; moveToCartActionLabel: string;
  maximumQuantityAriaLabel: string; detailsExpandedAriaLabel: string; detailsCollapsedAriaLabel: string;
  detailsExpandedLabel: string; detailsCollapsedLabel: string; removeFromFavouritesAriaLabel: string;
  removeLabel?: string; formatLocale?: string;
}
export interface ProductSubDetailsComponentLabels {
  productInformationTitle: string; specificationsTitle: string; inventoryTitle: string; variantDescriptionTitle: string;
  modificationDetailsTitle: string; variantNotesTitle: string; policiesGroupLabel: string; warrantyLabel: string;
  warrantyTitle: string; warrantySubtitle: string; returnPolicyLabel: string; returnPolicyLabelWithDays: string;
  returnPolicyTitle: string; returnPolicySubtitle: string; returnWindowSubtitle: string; returnsUnavailableSubtitle: string;
  openPolicyAriaLabel: string; closePolicyAriaLabel: string; fallbackPolicyTitle: string; descriptionTitle: string;
  variantDiscountAriaLabel: string; discountPercentTemplate: string; discountAmountTemplate: string;
  countryFlagAriaLabel: string; inventoryListLabels: ProductStockLocationListLabels;
  booleanTrueLabel?: string; booleanFalseLabel?: string;
}
export interface ProductStockLocationListLabels {
  title: string; locationSingular: string; locationPlural: string; productSingular: string; productPlural: string;
  packageSingular: string; packagePlural: string; productsLabel: string; packagesLabel: string;
  unavailableProductSummary: string; incompletePackageSummary: string; unknownCount: string; emptyText: string;
  summarySeparator: string; inventoryAriaLabel: string; dualCountAtLocationAriaLabel: string;
  productCountAtLocationAriaLabel: string; unavailableProductCountAtLocationAriaLabel: string;
  packageCountAtLocationAriaLabel: string;
}
export interface OpsStockLocationEntry {
  pickupLocationId?: number; id?: string | number; locationName?: string; name?: string; quantity?: number;
  availableStock?: number; packageQuantity?: number | null; lastRestockDate?: string;
}
export interface OpsChipConfig { label: string; tone?: string; color?: string; icon?: ReactNode; }
export interface OpsChipSpec { text?: string; label?: string; color?: string; tone?: string; variant?: string; }
export interface OpsPolicyCallbacks<TItem> {
  onWarrantyClick?: (warrantyInformation?: string | null, item?: TItem) => void;
  onReturnPolicyClick?: (returnPolicy?: string | null, returnWindowDays?: number, item?: TItem) => void;
  onPolicyClose?: (policyId: "warranty" | "returns") => void;
}
export interface OpsImageClickPayload { key: string; label: string; url: string; index: number; }
export interface OpsBaseComponentProps { className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean; }
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export interface ReactElement { type: string | Function; props: Record<string, unknown>; key?: string | null; }
export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | { readonly [key: string]: JsonValue } | readonly JsonValue[];
export interface CatalogVariantCore {
  sku?: string; upc?: string; model?: string; hsCode?: string; certificate?: string; condition?: string; taxCategory?: string;
  price?: number; pricePerUnit?: number; listPrice?: number; finalPrice?: number; discount?: number; isDiscountPercent?: boolean;
  currency?: string; currencyCountryCode?: string; amountInMinorUnits?: boolean; minorUnits?: number; currencyOptions?: CurrencyOption[];
  locale?: string; timeZone?: string; currencyDisplay?: "symbol" | "narrowSymbol" | "code";
  sizeLabel?: string; colorLabel?: string; color?: string; colorHex?: string; material?: string;
  length?: number; breadth?: number; height?: number; weightKgs?: number; itemModified?: boolean;
  packageType?: string; packagingLabel?: string; packageQuantity?: number; packageUnit?: string;
  packageLength?: number; packageBreadth?: number; packageHeight?: number; packageWeightKgs?: number;
  availableQuantity?: number; availableStock?: number; totalAvailableStock?: number | null;
  minOrderQuantity?: number; maxOrderQuantity?: number; countryOfManufacture?: string; dateOfManufacture?: string;
  expiryDate?: string; itemAvailableFrom?: string; itemAvailableFromTimezone?: string; isFragile?: boolean;
  requiresShipping?: boolean; isHazardous?: boolean; isAlcohol?: boolean; descriptionHtml?: string | null;
  modificationHtml?: string | null; notes?: string | null; warrantyInformation?: string | null;
  returnPolicy?: string | null; returnWindowDays?: number;
}
export interface CurrencyOption { value: string; label: string; code: string; symbol: string; name: string; flag: string; }
export interface OpsProductVariantModalLabels {
  galleryTitle: string; productFallbackLabel: string; modalTabsAriaLabel: string;
  previousImageAriaLabel: string; nextImageAriaLabel: string; chooseImageAriaLabel: string;
  showImageAriaTemplate: string; imageAltTemplate: string; imageCountTemplate: string; additionalImageTemplate: string;
  photoTemplate: string; fallbackTabLabel: string; fallbackTabInitial: string; closeModalLabel: string;
  imageTypeLabels: Readonly<Record<string, string>>; variantInspectorTitle: string;
  variantInspectorSubtitleTemplate: string; emptyVariantsMessage: string; unprovidedAttributeLabel: string;
  singleUnitPackageLabel: string; packageQuantityTemplate: string; colorSelectorLabel: string;
  sizeSelectorLabel: string; packagingSelectorLabel: string; selectPlaceholder: string; noSearchResultsTemplate: string;
  optionCountTemplate: string; availableLabel: string; noMatchLabel: string; packageUnitBadgeTemplate: string;
  packageSearchTemplate: string; colorSearchTemplate: string; sizeSearchTemplate: string; skuSearchPlaceholder: string;
  clearSkuSearchAriaLabel: string; noPhotographyTemplate: string;
}
export interface ProductImageGalleryLabels extends OpsProductVariantModalLabels {
  galleryTitle: string; productFallbackLabel: string; productFallbackInitial: string; noImagesMessage: string;
  imageUnavailableTemplate: string; productImagesAriaTemplate: string; openGalleryAriaTemplate: string;
  closeGalleryAriaTemplate: string; previousImageAriaLabel: string; nextImageAriaLabel: string;
  thumbnailsAriaLabel: string; chooseImageAriaLabel: string; showImageAriaTemplate: string; imageAltTemplate: string;
  imageCountTemplate: string; imageCollectionCountTemplate: string; openGalleryLabel: string; openImageAriaTemplate: string;
  viewFullGalleryLabel: string; additionalImageTemplate: string; imageTypeLabels: Readonly<Record<string, string>>;
  keyboardNavigationHint?: string; variantGalleryTitleTemplate?: string; variantPhotoPickerLabel?: string;
}
export type CSSProperties = Readonly<Record<string, string | number | boolean | undefined>>;`,
  },
};
