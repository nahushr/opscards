import type { ReactNode } from "react";
import type { GridPaginationModel, GridSortModel, GridValidRowModel } from "@mui/x-data-grid";
import type { FieldConfig, FieldType } from "@simplishelf/polyform";
import type { AddEditProductFieldType } from "../components/Products/AddEditProduct";
import type { PickupLocationGridColumn, PickupLocationInventoryEndpoints } from "../components/FulfillmentCenters/PickupLocationGrid";
import type { ProductVariantGridDetailsProps } from "../components/Products/ProductVariantGridDetails";
import type { AuditTrailCardLabels } from "../components/Grid/AuditTrailCard";
import type { OpsChipConfig } from "../components/Content/OpsViewSchemaRenderer";
import type { IconName } from "../components/Content/shared";
import type { Product } from "../components/Content/storefrontTypes";
import type { OpsProductVariantModalLabels } from "../components/Dialog/OpsProductVariantModal";
import type { GridChipItem, GridChipTone } from "../components/Grid/GridChip";
import type { GridProductItemData, ProductBadgeColor } from "../components/Grid/GridProductItemCell";
import type { GridProductDetailsData } from "../components/Grid/GridProductDetailsCell";
import type {
  SuperDataGridActionButtonsConfig,
  SuperDataGridFilterModel,
  SuperDataGridToolbarConfig,
} from "../components/Tables/types";
import type { RegionFormat } from "../types";
import type { ProductStockLocationListLabels } from "../components/FulfillmentCenters/ProductStockLocationList";
import type {
  CurrencyOptionsList,
  OpsGalleryDisplayMode,
  OpsGalleryImageInput,
  OpsGalleryImageSource,
  OpsGalleryVariantBase,
  OpsOption,
  OpsSearchRequestOptions,
} from "./common";
import type { OpsDataGridQuery, OpsDataGridResult } from "./dataGrid";
import type { OpsAuditMetadata, OpsFormDataGridFieldContext } from "./formAndView";
import type {
  CatalogAvailabilityInfo, CatalogDescriptionInfo, CatalogFlagsInfo,
  CatalogPackagingInfo, CatalogPricingInfo, CatalogSpecificationInfo, CatalogVariantCore,
} from "./catalog";

type ProductItemCurrencyOptions = CurrencyOptionsList;

// ---------------------------------------------------------------------------
// Re-exported Shared Catalog Models (canonical definitions in `src/models`)
// ---------------------------------------------------------------------------

export type ProductPricingInfo = CatalogPricingInfo;
export type ProductSpecificationInfo = CatalogSpecificationInfo;
export type ProductPackagingInfo = CatalogPackagingInfo;
export type ProductAvailabilityInfo = CatalogAvailabilityInfo;
export type ProductFlagsInfo = CatalogFlagsInfo;
export type ProductDescriptionInfo = CatalogDescriptionInfo;
export type ProductVariantCore = CatalogVariantCore;

// ---------------------------------------------------------------------------
// Mock / Database Product Records & Search
// ---------------------------------------------------------------------------

export interface ProductPickupLocationStock {
  pickupLocationId: number;
  locationName: string;
  availableStock: number;
  productCount?: number;
  packageCount?: number;
  packageQuantity?: number;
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

export interface ProductVariantRecord extends CatalogVariantCore {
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
  currentPrice?: number;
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

export interface ProductRecord extends CatalogVariantCore {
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
  productId?: number | string;
  pickupLocationId?: number | string;
  filterModel?: SuperDataGridFilterModel | null;
  search?: string;
}

// ---------------------------------------------------------------------------
// AddEditProduct Types
// ---------------------------------------------------------------------------

export type AddEditProductValues = Record<string, any>;

export type AddEditProductOption = OpsOption;

export type AddEditProductDataGridQuery = OpsDataGridQuery;

export type AddEditProductDataGridResult = OpsDataGridResult;

export interface ProductFormFieldContext extends OpsFormDataGridFieldContext<PickupLocationGridColumn> {
  /** Nested inventory modal endpoints & columns for embedded PickupLocationGrid DataGrid fields. */
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
}

type StandardFieldConfig = Omit<
  Partial<FieldConfig<AddEditProductValues>>,
  "name" | "label" | "type" | "data" | "options" | "fetchOptions" | "onChange" | "onImageChange" | "required" | "gridSize" | "component"
>;

export interface AddEditProductFieldConfig extends StandardFieldConfig {
  name: string;
  label: string;
  type: FieldType | AddEditProductFieldType;
  dataTestId?: string;
  labelTestId?: string;
  inputTestId?: string;
  imageTestId?: string;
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
  fetchData?: (params: AddEditProductDataGridQuery) => Promise<AddEditProductDataGridResult>;
  /** Strongly-typed columns to display for embedded PickupLocationGrid DataGrid fields. */
  columns?: readonly PickupLocationGridColumn[];
  /** Nested inventory modal endpoints & columns for embedded PickupLocationGrid DataGrid fields. */
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
  /** Disable the embedded DataGrid toolbar Filter button. */
  disableFilter?: boolean;
  /** Disable the embedded DataGrid toolbar Density button. */
  disableDensity?: boolean;
  /** Disable the embedded DataGrid toolbar Export button. */
  disableExport?: boolean;
  /** Disable the embedded DataGrid toolbar Columns button. */
  disableColumns?: boolean;
  /** Disable the embedded DataGrid saved views sidebar & Views button. */
  disableViews?: boolean;
  /** Grouped toolbar config for embedded DataGrid fields. */
  toolbar?: SuperDataGridToolbarConfig;
  /** Individual row action button visibility for embedded DataGrid fields. */
  actionButtons?: SuperDataGridActionButtonsConfig;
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
  dataTestId?: string;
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
  testId?: string;
}

export interface ProductAllocationQueueLabels {
  queueAriaLabel: string;
  title: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  searchButton: string;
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
  showMoreProducts?: string;
  loadingMoreProducts?: string;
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
// ProductImageGallery Types (canonical models in `src/models`)
// ---------------------------------------------------------------------------

export type ProductGalleryImageInput = OpsGalleryImageInput;

export type ProductGalleryImageSource = OpsGalleryImageSource;

export type ProductGalleryDisplayMode = OpsGalleryDisplayMode;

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

export type ProductGalleryVariantSource = OpsGalleryVariantBase;

// ---------------------------------------------------------------------------
// ProductItemCard & ProductItemsSection Types
// ---------------------------------------------------------------------------

export interface PurchaseOrderLineItemPickupLocation {
  pickupLocationId?: number;
  locationName?: string;
  addressNickName?: string;
  pickupLocation?: {
    pickupLocationId?: number;
    addressNickName?: string;
  };
  availableStock?: number;
  productCount?: number | null;
  packageCount?: number | null;
  packageQuantity?: number | null;
}

export interface PurchaseOrderLineItemVariant
  extends Partial<
    Omit<
      ProductVariantCore,
      "descriptionHtml" | "notes" | "modificationHtml" | "warrantyInformation" | "returnPolicy" | "totalAvailableStock"
    >
  > {
  productVariantId?: number;
  descriptionHtml?: string;
  notes?: string;
  modificationHtml?: string;
  images?: Record<string, string>;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: PurchaseOrderLineItemPickupLocation[];
}

export interface PurchaseOrderLineItemProduct
  extends Partial<
    Omit<
      ProductVariantCore,
      | "descriptionHtml"
      | "notes"
      | "modificationHtml"
      | "warrantyInformation"
      | "returnPolicy"
      | "totalAvailableStock"
      | "availableQuantity"
    >
  > {
  brand?: string;
  title?: string;
  categoryFullPath?: string;
  descriptionHtml?: string;
  notes?: string;
  modificationHtml?: string;
  warrantyInformation?: string;
  returnPolicy?: string;
  returnPolicies?: Array<{ returnPolicy?: string }>;
  totalAvailableStock?: number | null;
  availableQuantity?: number | null;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: PurchaseOrderLineItemPickupLocation[];
  images?: Array<{ url: string; label?: string }>;
  variants?: Array<PurchaseOrderLineItemVariant & { productVariantId: number }>;
}

export type PurchaseOrderLineItemPricing = ProductPricingInfo;
export type PurchaseOrderLineItemSpecifications = ProductSpecificationInfo;
export type PurchaseOrderLineItemPackaging = ProductPackagingInfo;
export type PurchaseOrderLineItemAvailability = ProductAvailabilityInfo;
export type PurchaseOrderLineItemFlags = ProductFlagsInfo;
export type PurchaseOrderLineItemDescription = ProductDescriptionInfo;

export interface PurchaseOrderLineItemData
  extends RegionFormat,
    Partial<Omit<PurchaseOrderLineItemProduct, "variants" | "pickupLocations" | "currency" | "discount" | "isDiscountPercent" | "brand" | "title" | "taxCategory" | "locale" | "availableQuantity">>,
    Partial<Omit<PurchaseOrderLineItemVariant, "pickupLocations" | "currency" | "discount" | "isDiscountPercent" | "productVariantId" | "sku" | "locale" | "images">> {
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
  pricePerUnit?: number;
  currency?: string;
  currencyCountryCode?: string;
  currencyOptions?: ProductItemCurrencyOptions;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  totalAvailableStock?: number | null;
  images?: Array<{ url: string; label?: string; name?: string }>;
  pickupLocations?: PurchaseOrderLineItemVariant["pickupLocations"];
  pricing?: PurchaseOrderLineItemPricing;
  specifications?: PurchaseOrderLineItemSpecifications;
  packaging?: PurchaseOrderLineItemPackaging;
  availability?: PurchaseOrderLineItemAvailability;
  flags?: PurchaseOrderLineItemFlags;
  description?: PurchaseOrderLineItemDescription;
  product?: PurchaseOrderLineItemProduct;
  variant?: PurchaseOrderLineItemVariant;
  category?: string;
  taxCategory?: string;
  testId?: string;
}

export interface ProductItemCardLabels {
  imageGalleryLabels?: ProductImageGalleryLabels;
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

export interface ProductPickerVariant extends Partial<ProductVariantCore> {
  productVariantId: number;
  images?: Record<string, string>;
  isDeleted?: boolean;
  pickupLocations?: Array<{ availableStock?: number }>;
  testId?: string;
}

export interface ProductPickerPackagingOption {
  value: string;
  label: string;
}

export interface ProductPickerProduct
  extends Partial<Omit<ProductVariantCore, "currency">> {
  productId: number;
  title: string;
  currency: string;
  brand?: string;
  packagingType?: string;
  packagingOptions?: readonly (string | ProductPickerPackagingOption)[];
  images?: Array<{ url: string; label: string }>;
  variants: ProductPickerVariant[];
  testId?: string;
}

export interface ProductPickerCardLabels {
  imageGalleryLabels?: ProductImageGalleryLabels;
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

export type ProductSearchRequestOptions = Pick<OpsSearchRequestOptions, "page" | "limit">;

// ---------------------------------------------------------------------------
// ProductSubDetailsComponent Types
// ---------------------------------------------------------------------------

export type ProductSubDetailsRowKind = "catalogPrice" | "variantDiscount" | "finalPrice" | "color" | "country";
export type ProductSubDetailsRow = [label: string, value: string, kind?: ProductSubDetailsRowKind, icon?: IconName];

export interface ProductSubDetailsLocation {
  id?: number | string;
  name: string;
  quantity: number;
  productCount?: number | null;
  packageCount?: number | null;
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
  testId?: string;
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
  removeLabel?: string;
  formatLocale?: string;
}

// ---------------------------------------------------------------------------
// ViewProductDetails Types
// ---------------------------------------------------------------------------

export interface ViewProductVariant extends GridProductItemData {
  availableQuantity?: number;
  countryOfManufactureFlag?: string;
  /** Compatibility alias accepted by detail galleries for host packaging data. */
  packagingType?: string;
}

export interface ViewProductDetailsData
  extends OpsAuditMetadata,
    Partial<Omit<ProductFlagsInfo, never>>,
    Partial<Omit<ProductAvailabilityInfo, "availableQuantity" | "availableStock" | "totalAvailableStock" | "countryOfManufacture" | "dateOfManufacture" | "expiryDate" | "itemAvailableFrom" | "itemAvailableFromTimezone">>,
    Partial<Omit<ProductDescriptionInfo, "descriptionHtml" | "modificationHtml" | "notes" | "warrantyInformation" | "returnPolicy">> {
  productId?: number;
  title?: string;
  brand?: string;
  taxCategory?: string;
  categoryFullPath?: string;
  warrantyInformation?: string;
  returnPolicy?: string;
  notes?: string;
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
