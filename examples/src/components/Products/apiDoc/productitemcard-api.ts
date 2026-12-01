import type { ComponentDoc } from "../../../types";

export const productItemCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-item-card",
  name: "ProductItemCard",
  description: "Purchase order line item card with thumbnail preview, variant tags, expandable metadata accordion, quantity editor, and remove actions.",
  tags: ["Purchase Orders", "Invoicing", "Line Items"],
  props: [
    { name: "items", type: "PurchaseOrderLineItemData[]", required: false, description: "Array of line items for multi-item managed lists." },
    { name: "onItemsChange", type: "(items: PurchaseOrderLineItemData[]) => void", required: false, description: "Receives updated line-item arrays after quantity, price, or removal actions." },
    { name: "item", type: "PurchaseOrderLineItemData", required: false, description: "Single line item when controlling one card directly." },
    { name: "labels", type: "ProductItemCardLabels", required: true, description: "All visible labels, unit text, fallback templates, and accessibility copy used by the line item." },
    { name: "productDetailsLabels", type: "ProductSubDetailsComponentLabels", required: true, description: "Copy used by the expanded ProductSubDetailsComponent sections and policy dialogs." },
    { name: "isExpanded", type: "boolean", required: false, default: "false", description: "Controls whether the collapsible variant details are open." },
    { name: "isView", type: "boolean", required: false, default: "false", description: "Read-only mode hiding edit triggers." },
    { name: "disabled", type: "boolean", required: false, default: "false", description: "Disables editable controls and actions." },
    { name: "onToggleExpand", type: "() => void", required: false, description: "Triggered when clicking the accordion header." },
    { name: "onRemove", type: "() => void", required: false, description: "Callback when the delete button is pressed." },
    { name: "onQuantityChange", type: "(quantity: number) => void", required: false, description: "Callback when quantity field changes." },
    { name: "onUpdateProduct", type: "(productId: number, variantId: number | undefined, quantity: number, pricePerUnit: number) => void", required: false, description: "Receives the edited quantity and unit price together." },
    { name: "taxAmount / taxRatePercent / taxPending / taxMessage", type: "number / number / boolean / string", required: false, description: "Optional line-item tax display state." },
    { name: "shippingAddress / deliveryAddress", type: "TaxAddressInput", required: false, description: "Optional shipping/delivery address for dynamic sales tax calculation." },
    { name: "onTaxCalculated / onTaxChange", type: "callbacks", required: false, description: "Callbacks notifying the caller when dynamic sales tax calculation finishes or changes status." },
    { name: "chips", type: "OpsChipConfig[]", required: false, description: "Optional custom OpsCard chips rendered via GridChip." },
    { name: "imageGalleryTrigger", type: "ReactNode", required: false, description: "Optional custom trigger element for the line-item image gallery." },
    { name: "onImageClick", type: "(image, item?) => void", required: false, description: "Called when a product image or gallery thumbnail is clicked." },
    { name: "onWarrantyClick / onReturnPolicyClick", type: "callbacks", required: false, description: "Triggered when policy chips inside the expanded details are clicked." },
    { name: "className", type: "string", required: false, description: "Optional CSS class applied to the root card or multi-item list." },
    { name: "testId", type: "string", required: false, description: "Root test id forwarded to child labels, images, inputs, and action buttons for Playwright testing." },
  ],
  dataSchema: {
    typescriptInterface: `export interface RegionFormat {
  locale?: string;
  timeZone?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code";
}

export interface ProductItemCardProps {
  item?: PurchaseOrderLineItemData;
  items?: PurchaseOrderLineItemData[];
  onItemsChange?: (items: PurchaseOrderLineItemData[]) => void;
  labels: ProductItemCardLabels;
  productDetailsLabels: ProductSubDetailsComponentLabels;
  isExpanded?: boolean;
  isView?: boolean;
  disabled?: boolean;
  onToggleExpand?: () => void;
  onRemove?: () => void;
  onQuantityChange?: (quantity: number) => void;
  onUpdateProduct?: (productId: number, variantId: number | undefined, quantity: number, pricePerUnit: number) => void;
  taxAmount?: number;
  taxRatePercent?: number;
  taxPending?: boolean;
  taxMessage?: string;
  imageGalleryTrigger?: ReactNode;
  shippingAddress?: TaxAddressInput;
  deliveryAddress?: TaxAddressInput;
  onTaxCalculated?: (result: TaxCalculationResult) => void;
  onTaxChange?: (amount: number, status: "ready" | "pending" | "needs-address" | "unsupported" | "error") => void;
  chips?: readonly OpsChipConfig[];
  onImageClick?: (image: { key: string; label: string; url: string; index: number }, item?: PurchaseOrderLineItemData) => void;
  onWarrantyClick?: (warrantyInformation?: string | null, item?: PurchaseOrderLineItemData) => void;
  onReturnPolicyClick?: (returnPolicy?: string | null, returnWindowDays?: number, item?: PurchaseOrderLineItemData) => void;
  className?: string;
  testId?: string;
}

export interface PurchaseOrderLineItemPricing {
  pricePerUnit?: number;
  listPrice?: number;
  price?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  currency?: string;
  currencyCountryCode?: string;
  locale?: string;
}

export interface PurchaseOrderLineItemSpecifications {
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  material?: string;
  length?: number;
  breadth?: number;
  height?: number;
  weightKgs?: number;
  itemModified?: boolean;
}

export interface PurchaseOrderLineItemPackaging {
  packageType?: string;
  packagingLabel?: string;
  packageQuantity?: number;
  packageUnit?: string;
  packageLength?: number;
  packageBreadth?: number;
  packageHeight?: number;
  packageWeightKgs?: number;
}

export interface PurchaseOrderLineItemAvailability {
  availableQuantity?: number;
  totalAvailableStock?: number | null;
  minOrderQuantity?: number;
  maxOrderQuantity?: number;
  countryOfManufacture?: string;
  dateOfManufacture?: string;
  expiryDate?: string;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
}

export interface PurchaseOrderLineItemFlags {
  isFragile?: boolean;
  requiresShipping?: boolean;
  isHazardous?: boolean;
  isAlcohol?: boolean;
}

export interface PurchaseOrderLineItemDescription {
  descriptionHtml?: string | null;
  modificationHtml?: string | null;
  notes?: string | null;
  warrantyInformation?: string | null;
  returnPolicy?: string | null;
  returnWindowDays?: number;
}

export interface PurchaseOrderLineItemData extends RegionFormat {
  productId: number;
  productVariantId?: number;
  brand?: string;
  title?: string;
  category?: string;
  taxCategory?: string;
  sku?: string;
  upc?: string;
  model?: string;
  hsCode?: string;
  certificate?: string;
  condition?: string;
  quantity: number;
  mainImageUrl?: string;
  images?: Array<{ url: string; label?: string; name?: string }>;
  pickupLocations?: Array<{
    pickupLocationId?: number;
    locationName?: string;
    addressNickName?: string;
    availableStock: number;
    packageQuantity?: number;
  }>;
  pricing?: PurchaseOrderLineItemPricing;
  specifications?: PurchaseOrderLineItemSpecifications;
  packaging?: PurchaseOrderLineItemPackaging;
  availability?: PurchaseOrderLineItemAvailability;
  flags?: PurchaseOrderLineItemFlags;
  description?: PurchaseOrderLineItemDescription;
  // Optional flat legacy fields also supported
  pricePerUnit?: number;
  currency?: string;
  discount?: number;
  isDiscountPercent?: boolean;
  totalAvailableStock?: number | null;
}

export interface ProductItemCardLabels {
  imageGalleryLabels: ProductImageGalleryLabels;
  rootAriaLabelTemplate: string;
  fallbackProductTitleTemplate: string;
  pickupLocationIndexTemplate: string;
  pickupLocationIdTemplate: string;
  variantFallbackTemplate: string;
  dimensionUnit: string;
  dimensionsTemplate: string;
  weightUnit: string;
  weightTemplate: string;
  booleanTrueLabel: string;
  booleanFalseLabel: string;
  fragileLabel?: string;
  requiresShippingLabel?: string;
  hazardousLabel?: string;
  alcoholLabel?: string;
  productInformationLabels: {
    variantId: string;
    variant: string;
    sku: string;
    catalogPrice: string;
    variantDiscount: string;
    certificate: string;
    hsCode: string;
    country: string;
    condition: string;
    dateOfManufacture: string;
    expiryDate: string;
    availableFrom: string;
    availableQuantity: string;
    brand?: string;
    category?: string;
    taxCategory?: string;
    material?: string;
    minOrderQuantity?: string;
    maxOrderQuantity?: string;
    returnWindow?: string;
  };
  specificationLabels: {
    dimensions: string;
    weight: string;
    colorValue: string;
    modelAndUpc: string;
    modified: string;
    alcohol: string;
    hazardousMaterial: string;
    packageDimensions?: string;
    packageWeight?: string;
    packagingType?: string;
  };
  availabilityLabels: { unavailable: string; inStock: string; outOfStock: string };
  removeItemLabel: string;
  removeItemAriaLabel: string;
  quantityLabel: string;
  quantityAriaLabelTemplate: string;
  decreaseQuantityAriaLabelTemplate: string;
  increaseQuantityAriaLabelTemplate: string;
  pricePerUnitLabel: string;
  unitPriceAriaLabelTemplate: string;
  wasPriceTemplate: string;
  discountTemplate: string;
  discountPercentTemplate: string;
  discountAriaLabelTemplate: string;
  noDiscountLabel: string;
  discountAppliedTemplate: string;
  itemTotalLabel: string;
  subtotalLabel: string;
  taxLabel: string;
  taxRateLabelTemplate: string;
  taxPendingLabel: string;
  totalDiscountLabel: string;
  totalLabel: string;
  showProductDetailsLabel: string;
  hideProductDetailsLabel: string;
}

export interface ProductSubDetailsComponentLabels {
  productInformationTitle: string;
  specificationsTitle: string;
  inventoryTitle: string;
  variantDescriptionTitle: string;
  modificationDetailsTitle: string;
  variantNotesTitle: string;
  policiesGroupLabel: string;
  warrantyLabel: string;
  warrantyTitle: string;
  warrantySubtitle: string;
  returnPolicyLabel: string;
  returnPolicyLabelWithDays: string;
  returnPolicyTitle: string;
  returnPolicySubtitle: string;
  returnWindowSubtitle: string;
  returnsUnavailableSubtitle: string;
  openPolicyAriaLabel: string;
  closePolicyAriaLabel: string;
  fallbackPolicyTitle: string;
  descriptionTitle: string;
  variantDiscountAriaLabel: string;
  discountPercentTemplate: string;
  discountAmountTemplate: string;
  countryFlagAriaLabel: string;
  inventoryListLabels: ProductStockLocationListLabels;
  booleanTrueLabel?: string;
  booleanFalseLabel?: string;
}

export interface RegionFormat {
  /** BCP 47 locale used for numbers, currencies, and dates (for example \

export interface PurchaseOrderLineItemProduct extends RegionFormat {
  brand?: string;
  title?: string;
  categoryFullPath?: string;
  material?: string;
  descriptionHtml?: string;
  notes?: string;
  modificationHtml?: string;
  certificate?: string;
  hsCode?: string;
  condition?: string;
  expiryDate?: string;
  dateOfManufacture?: string;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
  itemModified?: boolean;
  isAlcohol?: boolean;
  isHazardous?: boolean;
  isFragile?: boolean;
  requiresShipping?: boolean;
  minOrderQuantity?: number;
  maxOrderQuantity?: number;
  color?: string;
  colorLabel?: string;
  model?: string;
  upc?: string;
  countryOfManufacture?: string;
  packagingLabel?: string;
  length?: number;
  breadth?: number;
  height?: number;
  weightKgs?: number;
  packageLength?: number;
  packageBreadth?: number;
  packageHeight?: number;
  packageWeightKgs?: number;
  warrantyInformation?: string;
  returnPolicy?: string;
  returnPolicies?: Array<{ returnPolicy?: string }>;
  returnWindowDays?: number;
  totalAvailableStock?: number | null;
  availableQuantity?: number | null;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: PurchaseOrderLineItemPickupLocation[];
  currency?: string;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  currencyOptions?: ProductItemCurrencyOptions;
  images?: Array<{ url: string; label?: string }>;
  variants?: Array<PurchaseOrderLineItemVariant & { productVariantId: number }>;
  taxCategory?: string;
}

export interface PurchaseOrderLineItemVariant {
  productVariantId?: number;
  descriptionHtml?: string;
  notes?: string;
  modificationHtml?: string;
  sku?: string;
  certificate?: string;
  hsCode?: string;
  expiryDate?: string;
  dateOfManufacture?: string;
  condition?: string;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
  itemModified?: boolean;
  isAlcohol?: boolean;
  isHazardous?: boolean;
  isFragile?: boolean;
  requiresShipping?: boolean;
  minOrderQuantity?: number;
  maxOrderQuantity?: number;
  material?: string;
  packagingLabel?: string;
  color?: string;
  model?: string;
  upc?: string;
  countryOfManufacture?: string;
  length?: number;
  breadth?: number;
  height?: number;
  weightKgs?: number;
  packageLength?: number;
  packageBreadth?: number;
  packageHeight?: number;
  packageWeightKgs?: number;
  sizeLabel?: string;
  colorLabel?: string;
  availableQuantity?: number;
  price?: number;
  currency?: string;
  discount?: number;
  isDiscountPercent?: boolean;
  images?: Record<string, string>;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: PurchaseOrderLineItemPickupLocation[];
  taxCategory?: string;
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

export interface PurchaseOrderLineItemPickupLocation {
  pickupLocation?: {
    pickupLocationId?: number;
    addressNickName?: string;
  };
  availableStock?: number;
  packageQuantity?: number | null;
}
 \`en-GB\`). */
  locale?: string;
  /** IANA time zone used for dates (for example \`Europe/London\`). */
  timeZone?: string;
  /** Optional currency style. Use \`code\` to distinguish currencies that share a symbol. */
  currencyDisplay?: "symbol" | "narrowSymbol" | "code";
}

export interface PurchaseOrderLineItemProduct extends RegionFormat {
  brand?: string;
  title?: string;
  categoryFullPath?: string;
  material?: string;
  descriptionHtml?: string;
  notes?: string;
  modificationHtml?: string;
  certificate?: string;
  hsCode?: string;
  condition?: string;
  expiryDate?: string;
  dateOfManufacture?: string;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
  itemModified?: boolean;
  isAlcohol?: boolean;
  isHazardous?: boolean;
  isFragile?: boolean;
  requiresShipping?: boolean;
  minOrderQuantity?: number;
  maxOrderQuantity?: number;
  color?: string;
  colorLabel?: string;
  model?: string;
  upc?: string;
  countryOfManufacture?: string;
  packagingLabel?: string;
  length?: number;
  breadth?: number;
  height?: number;
  weightKgs?: number;
  packageLength?: number;
  packageBreadth?: number;
  packageHeight?: number;
  packageWeightKgs?: number;
  warrantyInformation?: string;
  returnPolicy?: string;
  returnPolicies?: Array<{ returnPolicy?: string }>;
  returnWindowDays?: number;
  totalAvailableStock?: number | null;
  availableQuantity?: number | null;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: PurchaseOrderLineItemPickupLocation[];
  currency?: string;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  currencyOptions?: ProductItemCurrencyOptions;
  images?: Array<{ url: string; label?: string }>;
  variants?: Array<PurchaseOrderLineItemVariant & { productVariantId: number }>;
  taxCategory?: string;
}

export interface PurchaseOrderLineItemVariant {
  productVariantId?: number;
  descriptionHtml?: string;
  notes?: string;
  modificationHtml?: string;
  sku?: string;
  certificate?: string;
  hsCode?: string;
  expiryDate?: string;
  dateOfManufacture?: string;
  condition?: string;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
  itemModified?: boolean;
  isAlcohol?: boolean;
  isHazardous?: boolean;
  isFragile?: boolean;
  requiresShipping?: boolean;
  minOrderQuantity?: number;
  maxOrderQuantity?: number;
  material?: string;
  packagingLabel?: string;
  color?: string;
  model?: string;
  upc?: string;
  countryOfManufacture?: string;
  length?: number;
  breadth?: number;
  height?: number;
  weightKgs?: number;
  packageLength?: number;
  packageBreadth?: number;
  packageHeight?: number;
  packageWeightKgs?: number;
  sizeLabel?: string;
  colorLabel?: string;
  availableQuantity?: number;
  price?: number;
  currency?: string;
  discount?: number;
  isDiscountPercent?: boolean;
  images?: Record<string, string>;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: PurchaseOrderLineItemPickupLocation[];
  taxCategory?: string;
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

export interface PurchaseOrderLineItemPickupLocation {
  pickupLocation?: {
    pickupLocationId?: number;
    addressNickName?: string;
  };
  availableStock?: number;
  packageQuantity?: number | null;
}

export type ProductItemCurrencyOptions = Record<string, unknown>;`,
  },
};
