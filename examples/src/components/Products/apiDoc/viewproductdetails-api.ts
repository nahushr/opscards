import type { ComponentDoc } from "../../../types";

export const viewProductDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-product-details",
  name: "ViewProductDetails",
  description: "Read-only schema-driven product, variant, policy, inventory, image, notes, and flat Record activity cards with prop-driven card/section icons.",
  tags: ["Product", "Details", "Variants", "Read-only", "AuditTrail"],
  props: [
    { name: "cards", type: "OpsViewCardConfig[]", required: false, description: "Schema-driven cards, icons, sections, field types, and repeatable variant cards." },
    { name: "data", type: "ViewProductDetailsData | Record<string, unknown>", required: true, description: "Product information, variants, prices, availability, inventory, photos, policies, notes, and audit metadata." },
    { name: "labels", type: "ViewProductDetailsLabels", required: false, description: "Section titles, field labels, audit copy, and empty values." },
    { name: "icons", type: "Record<string, OpsIconValue>", required: false, description: "Prop-driven icon registry keyed by card/section ID or semantic key (e.g. 'product-details', 'sell', 'notes', 'audit')." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Copy for the reusable product image gallery." },
    { name: "locationLabels", type: "ProductStockLocationListLabels", required: true, description: "Copy for inventory by pickup location." },
    { name: "expandedVariantIds / onExpandedVariantIdsChange", type: "readonly (string | number)[] / callback", required: false, description: "Controlled variant accordion state." },
    { name: "className", type: "string", required: false, description: "Additional root CSS class." },
    { name: "testId", type: "string", required: false, description: "Root test id forwarded to child labels, images, inputs, and action buttons for Playwright testing." },
  ],
  dataSchema: {
    typescriptInterface: `export interface ViewProductDetailsProps {
  cards?: readonly OpsViewCardConfig[];
  data: ViewProductDetailsData | Record<string, unknown>;
  labels?: ViewProductDetailsLabels;
  icons?: Record<string, OpsIconValue>;
  imageGalleryLabels: ProductImageGalleryLabels;
  locationLabels: ProductStockLocationListLabels;
  expandedVariantIds?: readonly (string | number)[];
  onExpandedVariantIdsChange?: (ids: readonly (string | number)[]) => void;
  testId?: string;
}

export interface OpsViewCardConfig {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: OpsIconValue;
  sections: readonly OpsViewSectionConfig[];
  repeatable?: {
    path: string;
    idField?: string;
    itemTitleTemplate?: string;
    expandAriaTemplate?: string;
    collapseAriaTemplate?: string;
    emptyMessage?: string;
    itemIcon?: OpsIconValue;
  };
}

export interface ViewProductDetailsData {
  productId?: number;
  title?: string;
  brand?: string;
  taxCategory?: string;
  categoryFullPath?: string;
  isFragile?: boolean;
  requiresShipping?: boolean;
  isHazardous?: boolean;
  isAlcohol?: boolean;
  minOrderQuantity?: number;
  maxOrderQuantity?: number;
  returnWindowDays?: number;
  warrantyInformation?: string;
  returnPolicy?: string;
  notes?: string;
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
  variants: readonly ViewProductVariant[];
}

export interface ViewProductDetailsLabels {
  productTitle: string;
  productSubtitle: string;
  variantsTitle: string;
  variantsSubtitle: string;
  variantDetailsTitle: string;
  notesTitle: string;
  notesSubtitle: string;
  audit: AuditTrailCardLabels;
  pricingTitle: string;
  availabilityTitle: string;
  imagesTitle: string;
  warrantyTitle: string;
  returnPolicyTitle: string;
  descriptionTitle: string;
  modificationTitle: string;
  variantNotesTitle: string;
  variantTemplate: string;
  expandVariantTemplate: string;
  collapseVariantTemplate: string;
  locationTemplate: string;
  emptyVariants: string;
  emptyValue: string;
  yes: string;
  no: string;
  fields: {
    title: string;
    brand: string;
    taxCategory: string;
    category: string;
    isFragile: string;
    requiresShipping: string;
    isHazardous: string;
    isAlcohol: string;
    minOrderQuantity: string;
    maxOrderQuantity: string;
    returnWindowDays: string;
    sizeLabel: string;
    sku: string;
    color: string;
    colorLabel: string;
    certificate: string;
    hsCode: string;
    expiryDate: string;
    dateOfManufacture: string;
    condition: string;
    countryOfManufacture: string;
    model: string;
    upc: string;
    itemModified: string;
    currency: string;
    price: string;
    discount: string;
    isDiscountPercent: string;
    length: string;
    breadth: string;
    height: string;
    weightKgs: string;
    availableQuantity: string;
    itemAvailableFrom: string;
    itemAvailableFromTimezone: string;
  };
}

export interface ProductImageGalleryLabels extends OpsProductVariantModalLabels {
  galleryTitle: string;
  productFallbackLabel: string;
  productFallbackInitial: string;
  noImagesMessage: string;
  imageUnavailableTemplate: string;
  productImagesAriaTemplate: string;
  openGalleryAriaTemplate: string;
  closeGalleryAriaTemplate: string;
  previousImageAriaLabel: string;
  nextImageAriaLabel: string;
  thumbnailsAriaLabel: string;
  chooseImageAriaLabel: string;
  showImageAriaTemplate: string;
  imageAltTemplate: string;
  imageCountTemplate: string;
  imageCollectionCountTemplate: string;
  openGalleryLabel: string;
  openImageAriaTemplate: string;
  viewFullGalleryLabel: string;
  additionalImageTemplate: string;
  imageTypeLabels: Readonly<Record<string, string>>;
  keyboardNavigationHint?: string;
  variantGalleryTitleTemplate?: string;
  variantPhotoPickerLabel?: string;
}

export interface ProductStockLocationListLabels {
  title: string;
  locationSingular: string;
  locationPlural: string;
  productSingular: string;
  productPlural: string;
  packageSingular: string;
  packagePlural: string;
  productsLabel: string;
  packagesLabel: string;
  unavailableProductSummary: string;
  incompletePackageSummary: string;
  unknownCount: string;
  emptyText: string;
  summarySeparator: string;
  inventoryAriaLabel: string;
  dualCountAtLocationAriaLabel: string;
  productCountAtLocationAriaLabel: string;
  unavailableProductCountAtLocationAriaLabel: string;
  packageCountAtLocationAriaLabel: string;
}

export interface OpsViewSectionConfig {
  id?: string;
  title?: ReactNode;
  icon?: OpsIconValue;
  layout?: "grid" | "chips" | "rich" | "stack";
  fields: readonly OpsViewFieldConfig[];
}

export interface GridAuditActor {
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  emailAddress?: string | null;
  loginName?: string | null;
  avatarUrl?: string | null;
  profilePicture?: string | null;
  profilePictureUrl?: string | null;
  photoUrl?: string | null;
  imageUrl?: string | null;
}

export interface ViewProductVariant extends GridProductItemData {
  availableQuantity?: number;
  countryOfManufactureFlag?: string;
}

export interface AuditTrailCardLabels {
  title: string;
  createdBy: string;
  modifiedBy: string;
  emptyValue: string;
  locale?: string;
  timeZone?: string;
}

export interface OpsViewFieldConfig {
  name: string;
  label?: string;
  type: OpsViewFieldType | \

export interface GridProductItemData {
  productVariantId?: number;
  productId?: number;
  sizeLabel?: string;
  descriptionHtml?: string;
  notes?: string;
  colorLabel?: string;
  color?: string;
  certificate?: string;
  sku?: string;
  hsCode?: string;
  expiryDate?: string;
  dateOfManufacture?: string;
  condition?: string;
  countryOfManufacture?: string;
  model?: string;
  itemModified?: boolean;
  isAlcohol?: boolean;
  isHazardous?: boolean;
  upc?: string;
  modificationHtml?: string;
  price?: number;
  currency?: string;
  discount?: number;
  isDiscountPercent?: boolean;
  length?: number;
  breadth?: number;
  height?: number;
  weightKgs?: number;
  packageType?: string;
  packageQuantity?: number;
  packageUnit?: string;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
  images?: ProductGalleryImageSource;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: GridProductItemLocation[];
}

export type ProductGalleryImageSource =
  | Readonly<Record<string, string>>
  | readonly (ProductGalleryImageInput | string)[];

export interface GridProductItemLocation {
  pickupLocation?: { pickupLocationId?: number; addressNickName?: string };
  pickupLocationId?: number;
  addressNickName?: string;
  locationName?: string;
  availableStock?: number;
  packageQuantity?: number | null;
}

  type: OpsViewFieldType | string;
  icon?: OpsIconValue;
  fullRow?: boolean;
  currencyFieldName?: string;
  tone?: GridChipTone;
  color?: string;
  trueLabel?: string;
  falseLabel?: string;
  emptyValue?: string;
  locationTemplate?: string;
  render?: (context: OpsViewFieldContext) => ReactNode;
}

export interface GridProductItemData {
  productVariantId?: number;
  productId?: number;
  sizeLabel?: string;
  descriptionHtml?: string;
  notes?: string;
  colorLabel?: string;
  color?: string;
  certificate?: string;
  sku?: string;
  hsCode?: string;
  expiryDate?: string;
  dateOfManufacture?: string;
  condition?: string;
  countryOfManufacture?: string;
  model?: string;
  itemModified?: boolean;
  isAlcohol?: boolean;
  isHazardous?: boolean;
  upc?: string;
  modificationHtml?: string;
  price?: number;
  currency?: string;
  discount?: number;
  isDiscountPercent?: boolean;
  length?: number;
  breadth?: number;
  height?: number;
  weightKgs?: number;
  packageType?: string;
  packageQuantity?: number;
  packageUnit?: string;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
  images?: ProductGalleryImageSource;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: GridProductItemLocation[];
}

export type GridChipTone =
  | "primary" | "info" | "success" | "warning" | "error"
  | "purple" | "neutral" | "teal" | "cyan" | "indigo" | "orange" | "slate"
  | "blue" | "green" | "amber" | "rose";

export interface OpsViewFieldContext {
  field: OpsViewFieldConfig;
  value: unknown;
  record: Record<string, unknown>;
  rootData: Record<string, unknown>;
  index?: number;
}

export type ProductGalleryImageSource =
  | Readonly<Record<string, string>>
  | readonly (ProductGalleryImageInput | string)[];

export interface GridProductItemLocation {
  pickupLocation?: { pickupLocationId?: number; addressNickName?: string };
  pickupLocationId?: number;
  addressNickName?: string;
  locationName?: string;
  availableStock?: number;
  packageQuantity?: number | null;
}

export type OpsIconValue = ReactNode | string;

export type OpsViewFieldType = "text" | "number" | "currency" | "date" | "datetime" | "boolean" | "chip" | "chips" | "color" | "richtext" | "image-gallery" | "locations" | "audit-trail" | "custom";`,
  },
};
