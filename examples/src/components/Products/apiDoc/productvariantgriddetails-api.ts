import type { ComponentDoc } from "../../../types";

export const productVariantGridDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-variant-grid-details",
  name: "ProductVariantGridDetails",
  description: "Variant detail rows with product specifications, pricing, availability, and scrollable inventory-by-location totals for locations, products, and packages.",
  tags: ["Variant Table", "Dimensions", "Pricing Matrix"],
  props: [
    { name: "productItemLabels", type: "GridProductItemCellLabels", required: true, description: "Visible variant row labels, fallback values, units, quantity and discount templates, and locale formatting." },
    { name: "locationLabels", type: "ProductStockLocationListLabels", required: true, description: "Inventory list nouns, summaries, empty state, heading, and accessibility templates." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: false, default: "DEFAULT_IMAGE_GALLERY_LABELS", description: "Optional variant gallery fallback, image, modal, and accessible copy." },
    { name: "variants", type: "ProductVariantGridInfo[]", required: false, description: "Variant rows with inventory, pricing, dates, and specifications." },
    { name: "productId", type: "number", required: false, description: "Optional product ID (automatically inferred from variants[0].productId when omitted)." },
    { name: "product", type: "ProductData", required: false, description: "Optional legacy product wrapper containing product and variant identifiers." },
    { name: "pickupLocationId", type: "number", required: false, description: "Location ID used to show location-specific availability." },
    { name: "showZeroWhenUnmapped / bleedLeft / quantityVisible / quantityEditable", type: "boolean", required: false, description: "Display, alignment, and stock editing options." },
    { name: "columnVisibilityModel", type: "Record<string, boolean>", required: false, description: "Column visibility overrides." },
    { name: "variantModalType", type: '"picker" | "tabs" | "auto"', required: false, default: '"picker"', description: "Modal style when clicking variant thumbnails." },
    { name: "chips", type: "OpsChipConfig[]", required: false, description: "Optional custom OpsCard chips rendered above the variant rows." },
    { name: "getQuantity / onQuantityChange", type: "callbacks", required: false, description: "Controlled stock quantity getter and change handler." },
    { name: "formatDate / getConditionColor / getConditionLabel", type: "callbacks", required: false, description: "Date and condition formatting overrides." },
    { name: "testId", type: "string", required: false, default: '"product-variant-grid-details"', description: "Root test id forwarded to child chips, rows, individual variant rows, and item cells for Playwright testing." },
  ],
  dataSchema: {
    typescriptInterface: `export interface ProductVariantGridDetailsProps {
  productItemLabels: GridProductItemCellLabels;
  locationLabels: ProductStockLocationListLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  productId?: number;
  product?: ProductData;
  variants?: ProductVariantGridInfo[];
  pickupLocationId?: number;
  showZeroWhenUnmapped?: boolean;
  bleedLeft?: boolean;
  quantityVisible?: boolean;
  quantityEditable?: boolean;
  columnVisibilityModel?: Record<string, boolean>;
  variantModalType?: "tabs" | "picker" | "auto";
  chips?: readonly OpsChipConfig[];
  getQuantity?: (productId: number, productVariantId: number) => number | undefined;
  onQuantityChange?: (productId: number, productVariantId: number, quantity: number) => void;
  formatDate?: (value?: string, format?: string, timezone?: string) => string;
  getConditionColor?: (condition: string) => ProductBadgeColor;
  getConditionLabel?: (condition: string) => string;
  testId?: string;
}

export interface GridProductItemCellLabels {
  emptyValue: string;
  defaultCurrency: string;
  dateLocale?: string;
  variantTemplate: string;
  skuTemplate: string;
  skuLabel: string;
  upcLabel: string;
  dimensionsTemplate: string;
  dimensionsUnit: string;
  weightTemplate: string;
  weightUnit: string;
  hsCodeLabel: string;
  hazardousLabel: string;
  alcoholLabel: string;
  modifiedLabel: string;
  standardConditionLabel: string;
  pricingTitle: string;
  discountPercentTemplate: string;
  discountAmountTemplate: string;
  availabilityTitle: string;
  availableLabel: string;
  expiryLabel: string;
  stockTitle: string;
  notStockedPlaceholder: string;
  unitSingular: string;
  unitPlural: string;
  quantityTemplate: string;
  locationNameTemplate: string;
  imageFallbackInitial: string;
  conditionLabels: Readonly<Record<string, string>>;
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

export interface ProductData {
  productId?: number;
  product?: {
    productId?: number;
    variants?: ProductVariantGridInfo[];
  };
  variants?: ProductVariantGridInfo[];
}

export interface ProductVariantGridInfo extends GridProductItemData {}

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
}`,
  },
};
