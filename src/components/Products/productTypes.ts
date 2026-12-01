import type { ReactNode } from "react";
import type { GridPaginationModel, GridSortModel, GridValidRowModel } from "@mui/x-data-grid";
import type { FieldConfig, FieldType } from "@simplishelf/polyform";
import type { AddEditProductFieldType } from "./AddEditProduct";
import type { PickupLocationGridColumn, PickupLocationInventoryEndpoints } from "../FulfillmentCenters/PickupLocationGrid";
import type { ProductVariantGridDetailsProps } from "./ProductVariantGridDetails";
import type { AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import type { OpsChipConfig } from "../Content/OpsViewSchemaRenderer";
import type { IconName } from "../Content/shared";
import type { Product } from "../Content/storefrontTypes";
import type { OpsProductVariantModalLabels } from "../Dialog/OpsProductVariantModal";
import type { GridChipItem, GridChipTone } from "../Grid/GridChip";
import type { GridProductItemData, ProductBadgeColor } from "../Grid/GridProductItemCell";
import type { GridProductDetailsData } from "../Grid/GridProductDetailsCell";
import type { CurrencyNumberInputProps } from "../Primitives";
import type { SuperDataGridFilterModel } from "../Tables/types";
import type { ProductImage, RegionFormat } from "../../types";
import type { ProductStockLocationListLabels } from "../FulfillmentCenters/ProductStockLocationList";

// ---------------------------------------------------------------------------
// Mock / Database Product Records & Search
// ---------------------------------------------------------------------------

export interface ProductPickupLocationStock {
  pickupLocationId: number;
  locationName: string;
  availableStock: number;
  packageQuantity: number;
  lastRestockDate?: string;
}

export interface ProductSuggestionItem {
  productId: number;
  title: string;
  brand?: string;
  price?: number;
  currency?: string;
  thumbnail?: string;
  category?: string;
}

export interface ProductSuggestionsResponse {
  query: string;
  queries: string[];
  products: ProductSuggestionItem[];
  categories: string[];
}

export interface ServerProductSearchResponse {
  products: ProductPickerProduct[];
  total: number;
  query: string;
  serverTimeMs: number;
  page: number;
  limit: number;
}

export interface ProductVariantRecord {
  productId: number;
  productVariantId: number;
  sku: string;
  sizeLabel: string;
  colorLabel: string;
  color: string;
  packagingLabel: string;
  packageType: string;
  packageQuantity: number;
  packageUnit: string;
  price: number;
  discount: number;
  isDiscountPercent: boolean;
  currency: string;
  availableQuantity: number;
  countryOfManufacture: string;
  condition: string;
  material: string;
  certificate: string;
  hsCode: string;
  model: string;
  upc: string;
  weightKgs: number;
  length: number;
  breadth: number;
  height: number;
  packageWeightKgs: number;
  packageLength: number;
  packageBreadth: number;
  packageHeight: number;
  descriptionHtml: string;
  modificationHtml: string;
  itemAvailableFrom: string;
  itemAvailableFromTimezone: string;
  expiryDate: string;
  images: Record<string, string>;
  pickupLocations: ProductPickupLocationStock[];
  pickupLocationQuantities: Record<number, number>;
}

export interface ProductRecord {
  productId: number;
  title: string;
  brand: string;
  sku: string;
  currency: string;
  price: number;
  discount: number;
  isDiscountPercent: boolean;
  category: string;
  categoryFullPath: string;
  taxCategory: string;
  taxCategoryLabel: string;
  categoryId: number;
  isFragile: boolean;
  requiresShipping: boolean;
  isHazardous: boolean;
  isAlcohol: boolean;
  isDeleted: boolean;
  minOrderQuantity: number;
  maxOrderQuantity: number;
  returnWindowDays: number;
  descriptionHtml: string;
  warrantyInformation: string;
  returnPolicy: string;
  notes: string;
  createdBy: { name: string; email: string };
  createdAt: string;
  modifiedBy: { name: string; email: string };
  modifiedAt: string;
  images: Array<{ url: string; label: string }>;
  variants: ProductVariantRecord[];
}

export interface FetchProductsQuery {
  start?: number;
  end?: number;
  multiVariantOnly?: boolean;
}

// ---------------------------------------------------------------------------
// AddEditProduct Types
// ---------------------------------------------------------------------------

export type AddEditProductValues = Record<string, any>;

export interface AddEditProductOption {
  value: string | number;
  label: string;
  color?: string;
  [key: string]: unknown;
}

export interface AddEditProductDataGridQuery {
  page: number;
  pageSize: number;
  filterModel?: SuperDataGridFilterModel;
  sortModel?: GridSortModel;
}

export interface AddEditProductDataGridResult {
  rows: readonly GridValidRowModel[];
  rowCount: number;
}

export interface ProductFormFieldContext {
  name: string;
  value: unknown;
  data?: unknown;
  endpoint?: string;
  fetchData?: (params: AddEditProductDataGridQuery) => Promise<AddEditProductDataGridResult>;
  /** Strongly-typed columns to display for embedded PickupLocationGrid DataGrid fields. */
  columns?: readonly PickupLocationGridColumn[];
  /** Nested inventory modal endpoints & columns for embedded PickupLocationGrid DataGrid fields. */
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
  disabled: boolean;
  error?: string;
  onChange: (value: unknown) => void;
  setValue: (name: string, value: unknown) => void;
}

type StandardFieldConfig = Omit<
  Partial<FieldConfig<AddEditProductValues>>,
  "name" | "label" | "type" | "data" | "options" | "fetchOptions" | "onImageChange" | "required" | "gridSize"
>;

export interface AddEditProductFieldConfig extends StandardFieldConfig {
  name: string;
  label: string;
  type: FieldType | AddEditProductFieldType;
  required?: boolean;
  fullRow?: boolean;
  gridSize?: { xs: number; sm: number };
  defaultValue?: unknown;
  data?: readonly unknown[] | readonly AddEditProductOption[];
  options?: readonly AddEditProductOption[];
  helperText?: string;
  minDate?: Date;
  maxDate?: Date;
  minDateTime?: Date;
  maxDateTime?: Date;
  minimum?: number;
  maximum?: number;
  integer?: boolean;
  percentToggleFieldName?: string;
  onChange?: (value: unknown, name: string) => void;
  onImageChange?: (value: string) => void;
  render?: (context: ProductFormFieldContext) => ReactNode;
  component?: ReactNode;
  endpoint?: string;
  fetchData?: (params: AddEditProductDataGridQuery) => Promise<AddEditProductDataGridResult>;
  /** Strongly-typed columns to display for embedded PickupLocationGrid DataGrid fields. */
  columns?: readonly PickupLocationGridColumn[];
  /** Nested inventory modal endpoints & columns for embedded PickupLocationGrid DataGrid fields. */
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
  fetchOptions?: (parentId: number | null) => Promise<unknown[]>;
  lazyFetchOptions?: FieldConfig<AddEditProductValues>["fetchOptions"];
  getOptionId?: (option: any) => number;
  getOptionName?: (option: any) => string;
  getOptionPath?: (option: any) => string;
  isOptionLeaf?: (option: any) => boolean;
  getOptionById?: (id: number, data: readonly any[]) => any;
  displayPathName?: string;
  initialSelectedLabel?: string;
  initialParentId?: number | null;
}

export interface AddEditProductSectionConfig {
  id?: string;
  title?: string;
  fields: readonly AddEditProductFieldConfig[];
}

export interface AddEditProductCardConfig {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?:
    | ReactNode
    | "inventory"
    | "sell"
    | "notes"
    | "location"
    | "package"
    | "warehouse"
    | "order"
    | "delivery"
    | "items"
    | "financials";
  sections: readonly AddEditProductSectionConfig[];
  repeatable?: {
    path: string;
    itemTitle?: string;
    addLabel?: string;
    minItems?: number;
    testItemCount?: readonly [number, number];
  };
  data?: readonly GridValidRowModel[];
}

// ---------------------------------------------------------------------------
// ProductAllocationQueue Types
// ---------------------------------------------------------------------------

export interface ProductAllocationQueueItem {
  id: string | number;
  product: GridProductDetailsData;
  quantity: number;
  placedQuantity?: number;
  packageCount?: number;
}

export interface ProductAllocationQueueLabels {
  queueAriaLabel: string;
  title: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  loadingAriaLabel: string;
  loadingText: string;
  updatingResults: string;
  noServerResults: string;
  noSearchMatches: string;
  noProducts: string;
  placedStatus: string;
  partialStatus: string;
  needsReviewStatus: string;
  packageSingular: string;
  packagePlural: string;
  singlePackageTemplate: string;
  multiplePackagesTemplate: string;
  placementTemplate: string;
  resultsTemplate: string;
  matchingTemplate: string;
  productsTemplate: string;
}

// ---------------------------------------------------------------------------
// ProductCard Types
// ---------------------------------------------------------------------------

export interface ProductCardLabels {
  carouselRoleDescription: string;
  addToFavoritesTemplate: string;
  removeFromFavoritesTemplate: string;
  selectedVariantLabel: string;
  variantLabel: string;
  optionTemplate: string;
  currencyRegionTemplate: string;
  discountTemplate: string;
  colorLabel: string;
  chooseColorTemplate: string;
  selectColorTemplate: string;
  colorUnavailableTemplate: string;
  selectionUnavailableTemplate: string;
  unavailableTemplate: string;
  sizeLabel: string;
  chooseSizeTemplate: string;
  selectSizeTemplate: string;
  packageQuantityLabel: string;
  choosePackageTemplate: string;
  selectPackageTemplate: string;
  chooseVariantTemplate: string;
  removeFromCartTemplate: string;
  removeLabel: string;
  viewProductTemplate: string;
  discountAriaTemplate: string;
  productSpecificationsLabel: string;
  specificationValueTemplate: string;
  skuLabel: string;
  quantityLabel: string;
  decreaseQuantityTemplate: string;
  increaseQuantityTemplate: string;
  productQuantityTemplate: string;
  addToCartTemplate: string;
  addActionLabel: string;
  unavailableLabel: string;
}

// ---------------------------------------------------------------------------
// ProductGrid Types
// ---------------------------------------------------------------------------

export interface ProductGridPolicy {
  label: string;
  title: string;
  html?: string;
  subtitle?: string;
  tone?: "green" | "amber";
}

export interface ProductGridTerms {
  chips?: readonly GridChipItem[];
  policies?: readonly ProductGridPolicy[];
}

export interface ProductGridVariantOptions
  extends Omit<ProductVariantGridDetailsProps, "product" | "variants" | "imageGalleryLabels"> {
  expandLabelTemplate: string;
  collapseLabelTemplate: string;
}

export interface ProductGridServerRequest {
  viewId: string | null;
  filterModel: SuperDataGridFilterModel | null;
  paginationModel: GridPaginationModel | null;
  sortModel: GridSortModel;
  includeDeleted: boolean;
}

// ---------------------------------------------------------------------------
// ProductImageGallery Types
// ---------------------------------------------------------------------------

export interface ProductGalleryImageInput extends Partial<ProductImage> {
  url?: string;
  label?: string;
  key?: string;
}

export type ProductGalleryImageSource =
  | Readonly<Record<string, string>>
  | readonly (ProductGalleryImageInput | string)[];

export type ProductGalleryDisplayMode = "details" | "thumbnail" | "carousel" | "grid";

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

export interface ProductGalleryVariantSource {
  id: string | number;
  label: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  colorHex?: string;
  packageType?: string;
  packageQuantity?: number;
  packageUnit?: string;
  sku?: string;
  upc?: string;
  price?: number;
  currency?: string;
  discount?: number;
  isDiscountPercent?: boolean;
  condition?: string;
  availableStock?: number;
  pickupLocations?: any[];
  weightKgs?: number;
  dimensions?: { length?: number; breadth?: number; height?: number; unit?: string };
  model?: string;
  countryOfManufacture?: string;
  certificate?: string;
  previewUrl?: string;
  image?: string;
  images?: ProductGalleryImageSource;
  fallbackLabel?: string;
  [key: string]: any;
}

// ---------------------------------------------------------------------------
// ProductItemCard & ProductItemsSection Types
// ---------------------------------------------------------------------------

type ProductItemCurrencyOptions = CurrencyNumberInputProps["currencyOptions"];

export interface PurchaseOrderLineItemPickupLocation {
  pickupLocation?: {
    pickupLocationId?: number;
    addressNickName?: string;
  };
  availableStock?: number;
  packageQuantity?: number | null;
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

export interface PurchaseOrderLineItemData extends RegionFormat {
  productId: number;
  productVariantId?: number;
  brand?: string;
  title?: string;
  productTitle?: string;
  sku?: string;
  variantLabel?: string;
  mainImageUrl?: string;
  productImageUrl?: string;
  quantity: number;
  pricePerUnit: number;
  currency: string;
  currencyCountryCode?: string;
  currencyOptions?: ProductItemCurrencyOptions;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  totalAvailableStock?: number | null;
  images?: Array<{ url: string; label?: string }>;
  product?: PurchaseOrderLineItemProduct;
  variant?: PurchaseOrderLineItemVariant;
  category?: string;
  taxCategory?: string;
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

export interface ProductItemsSectionLabels {
  sectionTitle: string;
  addProductLabel: string;
  unknownProductLabel: string;
  emptyStateTitle: string;
  emptyStateDescription: string;
  deliveryAddressChangedNotice: string;
  productsChangedNotice: string;
  shippingCalculationError: string;
  noShipmentsError: string;
  zipCodeRequiredTaxMessage: string;
  unsupportedDestinationTaxMessage: string;
  taxEstimateUnavailableMessage: string;
  fallbackTaxCategory: string;
  productItemLabels: ProductItemCardLabels;
}

// ---------------------------------------------------------------------------
// ProductPickerCard & ProductSearchCard Types
// ---------------------------------------------------------------------------

export type ProductPickerVariantImageField =
  | "main"
  | "top"
  | "bottom"
  | "front"
  | "back"
  | "right"
  | "left"
  | "details"
  | "defect"
  | "additional1"
  | "additional2"
  | "additional3";

export interface ProductPickerVariant extends RegionFormat {
  productVariantId: number;
  sku?: string;
  sizeLabel?: string;
  colorLabel?: string;
  packagingLabel?: string;
  color?: string;
  availableQuantity?: number;
  price?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  currency?: string;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  currencyOptions?: ProductItemCurrencyOptions;
  images?: Record<string, string>;
  model?: string;
  weightKgs?: number;
  length?: number;
  breadth?: number;
  height?: number;
  isDeleted?: boolean;
  pickupLocations?: Array<{ availableStock?: number }>;
}

export interface ProductPickerPackagingOption {
  value: string;
  label: string;
}

export interface ProductPickerProduct extends RegionFormat {
  productId: number;
  title: string;
  currency: string;
  sku?: string;
  brand?: string;
  condition?: string;
  colorLabel?: string;
  color?: string;
  price?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  currencyOptions?: ProductItemCurrencyOptions;
  model?: string;
  weightKgs?: number;
  length?: number;
  breadth?: number;
  height?: number;
  packagingType?: string;
  packagingOptions?: readonly (string | ProductPickerPackagingOption)[];
  images?: Array<{ url: string; label: string }>;
  variants: ProductPickerVariant[];
}

export interface ProductPickerCardLabels {
  imageGalleryLabels: ProductImageGalleryLabels;
  variantImageLabels: Record<ProductPickerVariantImageField, string>;
  variantLabelTemplate: string;
  outOfStock: string;
  onlyCountLeftTemplate: string;
  inStock: string;
  stockUnavailable: string;
  availableTemplate: string;
  sku: string;
  model: string;
  availability: string;
  productImageFallback: string;
  percentOffTemplate: string;
  amountOffTemplate: string;
  sizing: string;
  color?: string;
  packaging?: string;
  unspecifiedOption?: string;
  variantSelectorAriaTemplate: string;
  quantityAndPricing: string;
  quantity: string;
  decreaseQuantity: string;
  increaseQuantity: string;
  pricePerUnit: string;
  lineTotal: string;
  productQuantityAriaTemplate: string;
  productPriceAriaTemplate: string;
  addedToOrder: string;
  addToOrder: string;
}

export interface ProductSearchCardLabels {
  title: string;
  subtitle: string;
  placeholder: string;
  searchButton: string;
  clearButton: string;
  searchAriaLabel: string;
  clearAriaLabel: string;
  resultsCountTemplate: string;
  allProductsTemplate: string;
  noResultsTemplate: string;
  searchHint: string;
  loadingHeading: string;
  loadingSubtext: string;
  suggestionsHeading: string;
  topProductsHeading: string;
  categoriesHeading: string;
  resetButton: string;
  showMoreProducts?: string;
  loadingMoreProducts?: string;
}

export interface ProductSearchRequestOptions {
  page: number;
  limit: number;
}

// ---------------------------------------------------------------------------
// ProductSubDetailsComponent Types
// ---------------------------------------------------------------------------

export type ProductSubDetailsRowKind = "catalogPrice" | "variantDiscount" | "finalPrice" | "color" | "country";
export type ProductSubDetailsRow = [label: string, value: string, kind?: ProductSubDetailsRowKind, icon?: IconName];

export interface ProductSubDetailsLocation {
  name: string;
  quantity: number;
  packageQuantity?: number | null;
}

export interface ProductSubDetailsPricing {
  listPrice?: number | null;
  discount?: number | null;
  isDiscountPercent?: boolean;
  currency: string;
  locale?: string;
  finalPrice?: number | null;
}

export interface ProductSubDetailsFlag {
  label: string;
  value?: boolean | string;
  tone?: GridChipTone;
}

export interface ProductSubDetailsComponentData {
  productInformation: ProductSubDetailsRow[];
  specifications: ProductSubDetailsRow[];
  colorValue?: string;
  pricing?: ProductSubDetailsPricing;
  descriptionHtml?: string | null;
  notes?: string | null;
  modificationHtml?: string | null;
  pickupLocations?: ProductSubDetailsLocation[];
  warrantyInformation?: string | null;
  returnPolicy?: string | null;
  returnWindowDays?: number;
  flags?: ProductSubDetailsFlag[];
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

// ---------------------------------------------------------------------------
// ProductVariantGridDetails Types
// ---------------------------------------------------------------------------

export type SuperDataGridBadgeColor = ProductBadgeColor;

export interface ProductVariantGridInfo extends GridProductItemData {}

export interface ProductData {
  productId?: number;
  product?: {
    productId?: number;
    variants?: ProductVariantGridInfo[];
  };
  variants?: ProductVariantGridInfo[];
}

// ---------------------------------------------------------------------------
// StorefrontFavouriteProductCard Types
// ---------------------------------------------------------------------------

export interface StorefrontFavouriteProductItem {
  product: Product;
  imageUrl?: string | null;
  images?: ProductGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
  priceLabel: string;
  originalPriceLabel?: string | null;
  stockState: "in-stock" | "low-stock" | "out-of-stock";
  currentInCart: number;
  maxQuantity: number;
  chips?: readonly OpsChipConfig[];
}

export interface StorefrontFavouriteProductCardLabels {
  fallbackProductTitleTemplate: string;
  fallbackImageInitial: string;
  savedImageCaption: string;
  inStockLabel: string;
  lowStockLabel: string;
  outOfStockLabel: string;
  onlyLeftTemplate: string;
  discountPercentTemplate: string;
  discountAmountTemplate: string;
  discountAriaLabelTemplate: string;
  mainImageLabel: string;
  imageNumberTemplate: string;
  variantFallbackTemplate: string;
  pickupLocationIndexTemplate: string;
  pickupLocationIdTemplate: string;
  variantInformationLabel: string;
  skuLabel: string;
  certificateLabel: string;
  hsCodeLabel: string;
  countryLabel: string;
  conditionLabel: string;
  conditionLabels: Readonly<Record<string, string>>;
  dateOfManufactureLabel: string;
  expiryDateLabel: string;
  availableFromLabel: string;
  availableQuantityLabel: string;
  dimensionsLabel: string;
  weightLabel: string;
  colorValueLabel: string;
  modelAndUpcLabel: string;
  modifiedLabel: string;
  alcoholLabel: string;
  hazardousMaterialLabel: string;
  dimensionUnit: string;
  weightUnit: string;
  booleanTrueLabel: string;
  booleanFalseLabel: string;
  variantValuesSeparator: string;
  modelAndUpcSeparator: string;
  outOfStockActionLabel: string;
  maximumInCartActionLabel: string;
  moveToCartActionLabel: string;
  maximumQuantityAriaLabel: string;
  detailsExpandedAriaLabel: string;
  detailsCollapsedAriaLabel: string;
  detailsExpandedLabel: string;
  detailsCollapsedLabel: string;
  removeFromFavouritesAriaLabel: string;
  formatLocale?: string;
}

// ---------------------------------------------------------------------------
// ViewProductDetails Types
// ---------------------------------------------------------------------------

export interface ViewProductVariant extends GridProductItemData {
  availableQuantity?: number;
  countryOfManufactureFlag?: string;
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
