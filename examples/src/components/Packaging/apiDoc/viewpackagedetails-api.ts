import type { ComponentDoc } from "../../../types";

export const viewPackageDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-package-details",
  name: "ViewPackageDetails",
  description: "Read-only package detail view with specifications, images, stock by fulfillment location, notes, and creator/modifier audit data.",
  tags: ["Packaging", "Details", "Read-only", "Audit"],
  props: [
    { name: "data", type: "ViewPackageDetailsData", required: true, description: "Package name/type, numeric measurements and price, image sources, location stock rows, notes, and audit actor/timestamp fields." },
    { name: "detailFields", type: "readonly OpsViewDetailField[]", required: false, description: "Cardless title/value rows supplied by the host, each with an optional semantic icon key or icon node." },
    { name: "labels", type: "ViewPackageDetailsLabels", required: false, description: "Complete detail-section, field, notes, empty-state, and nested audit label object." },
    { name: "icons", type: "ViewPackageDetailsIcons", required: false, description: "Optional semantic card and field icons keyed by name, type, length, breadth, height, maxWeight, capacity, packingWeightLimit, currency, and pricePerUnit." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: false, description: "Nested image-gallery labels, modal labels, image-type label map, and variant-picker labels." },
    { name: "locationLabels", type: "ProductStockLocationListLabels", required: false, description: "Nested inventory-by-location labels and accessible count templates." },
    { name: "inventoryDialog", type: "PickupLocationInventoryDialogOptions", required: false, description: "Configures the location-scoped Products and Packages modal opened from package inventory chips." },
    { name: "className / style / disabledBgCard / testId", type: "string / CSSProperties / boolean / string", required: false, description: "Root layout/frame and selector prefix. The prefix is applied to section headings, every field label/value, gallery controls, inventory rows, and audit controls." },
  ],
  dataSchema: {
    name: "ViewPackageDetailsProps and complete data object",
    description: "The data tab contains every prop. The package detail object is expanded from its root fields through nested audit actors, image values, and location rows to primitive leaves.",
    typescriptInterface: `export interface ViewPackageDetailsProps {
  detailFields?: readonly OpsViewDetailField[];
  data: ViewPackageDetailsData;
  labels?: ViewPackageDetailsLabels;
  icons?: ViewPackageDetailsIcons;
  imageGalleryLabels?: ProductImageGalleryLabels;
  locationLabels?: ProductStockLocationListLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  className?: string;
  style?: { [cssProperty: string]: string | number | boolean | undefined };
  disabledBgCard?: boolean;
  testId?: string;
}
export interface ViewPackageDetailsData {
  name: string;
  type: string;
  length?: number; breadth?: number; height?: number;
  maxWeight?: number; capacity?: number; packingWeightLimit?: number;
  currency?: string; pricePerUnit?: number; notes?: string;
  images?: ProductGalleryImageSource;
  locations?: readonly ProductStockLocation[];
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
}
export interface GridAuditActor {
  id?: string | number; firstName?: string; lastName?: string; fullName?: string;
  name?: string; email?: string; loginName?: string; avatarUrl?: string;
  profilePicture?: string; profilePictureUrl?: string; photoUrl?: string; imageUrl?: string;
}
export interface ProductStockLocation {
  id?: string | number; name: string;
  productCount?: number | null; packageCount?: number | null;
  quantity?: number | null; packageQuantity?: number | null;
}
export interface ProductGalleryImage {
  src?: string; url?: string; alt?: string; label?: string; name?: string; key?: string;
}
export type ProductGalleryImageSource = Readonly<Record<string, string>> | readonly (string | ProductGalleryImage)[];
export interface ViewPackageDetailsLabels {
  title: string; description?: string; packageSubtitle?: string;
  notesTitle: string; notesSubtitle?: string; audit: AuditTrailCardLabels;
  images: string; imagesSubtitle?: string; locations: string; locationsSubtitle?: string;
  name: string; type: string; length: string; breadth: string; height: string;
  maxWeight: string; capacity: string; packingWeightLimit: string; currency: string;
  pricePerUnit: string; empty: string;
}
export interface AuditTrailCardLabels {
  title: string; createdBy: string; modifiedBy: string; emptyValue: string;
  locale?: string; timeZone?: string;
}
export interface ViewPackageDetailsIcons {
  details?: OpsIconValue; name?: OpsIconValue; type?: OpsIconValue;
  length?: OpsIconValue; breadth?: OpsIconValue; height?: OpsIconValue;
  maxWeight?: OpsIconValue; capacity?: OpsIconValue; packingWeightLimit?: OpsIconValue;
  currency?: OpsIconValue; pricePerUnit?: OpsIconValue;
  images?: OpsIconValue; locations?: OpsIconValue;
  notes?: OpsIconValue; audit?: OpsIconValue;
}
export type OpsIconValue = string | ReactElement;
export interface ProductStockLocationListLabels {
  title: string; locationSingular: string; locationPlural: string;
  productSingular: string; productPlural: string; packageSingular: string; packagePlural: string;
  productsLabel: string; packagesLabel: string; unavailableProductSummary: string;
  incompletePackageSummary: string; unknownCount: string; emptyText: string; summarySeparator: string;
  inventoryAriaLabel: string; dualCountAtLocationAriaLabel: string;
  productCountAtLocationAriaLabel: string; unavailableProductCountAtLocationAriaLabel: string;
  packageCountAtLocationAriaLabel: string;
}
export interface ProductImageGalleryLabels {
  galleryTitle: string; productFallbackLabel: string; productFallbackInitial: string;
  noImagesMessage: string; imageUnavailableTemplate: string; productImagesAriaTemplate: string;
  openGalleryAriaTemplate: string; closeGalleryAriaTemplate: string; previousImageAriaLabel: string;
  nextImageAriaLabel: string; thumbnailsAriaLabel: string; chooseImageAriaLabel: string;
  showImageAriaTemplate: string; imageAltTemplate: string; imageCountTemplate: string;
  imageCollectionCountTemplate: string; openGalleryLabel: string; openImageAriaTemplate: string;
  viewFullGalleryLabel: string; additionalImageTemplate: string; imageTypeLabels: Readonly<Record<string, string>>;
  keyboardNavigationHint?: string; variantGalleryTitleTemplate?: string; variantPhotoPickerLabel?: string;
  modalTabsAriaLabel: string; photoTemplate: string; fallbackTabLabel: string; fallbackTabInitial: string;
  closeModalLabel: string; variantInspectorTitle: string; variantInspectorSubtitleTemplate: string;
  emptyVariantsMessage: string; unprovidedAttributeLabel: string; singleUnitPackageLabel: string;
  packageQuantityTemplate: string; colorSelectorLabel: string; sizeSelectorLabel: string;
  packagingSelectorLabel: string; selectPlaceholder: string; noSearchResultsTemplate: string;
  optionCountTemplate: string; availableLabel: string; noMatchLabel: string;
  packageUnitBadgeTemplate: string; packageSearchTemplate: string; colorSearchTemplate: string;
  sizeSearchTemplate: string; skuSearchPlaceholder: string; clearSkuSearchAriaLabel: string;
  noPhotographyTemplate: string;
}
export interface ReactElement { type: string | Function; props: Readonly<Record<string, unknown>>; key?: string | null; }`,
    fields: [
      { name: "data", type: "ViewPackageDetailsData", required: true, description: "Object root: name/type strings; measurements, capacity, currency and unit price numbers; notes string; nested images and location rows; created/modified actor and timestamp fields." },
      { name: "data.images", type: "ProductGalleryImageSource", required: false, description: "Either a string-keyed URL map or array of strings/image objects with optional src, url, alt, label, name, and key strings." },
      { name: "data.locations[]", type: "ProductStockLocation[]", required: false, description: "Location ID and name with optional product/package counts and on-hand quantities. When both counts are supplied, the location renders the shared green Products and purple Packages chips." },
      { name: "data.createdBy / modifiedBy", type: "GridAuditActor | string | null", required: false, description: "Actor string or object with optional string/number ID, names, email/login, and avatar/profile image URL strings." },
      { name: "data.createdAt / modifiedAt", type: "string | number | Date | null", required: false, description: "ISO date string, numeric epoch value, Date object, or null." },
      { name: "labels.audit", type: "AuditTrailCardLabels", required: false, description: "Optional nested override with title, creator/modifier captions, empty value, locale, and time zone strings." },
      { name: "testId", type: "string", required: false, description: "Root test ID prefix for section, field, label, value, gallery, inventory row, and audit selectors." },
    ],
  },
};
