import type { ComponentDoc } from "../../../types";

export const productItemCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-item-card",
  name: "ProductItemCard",
  description: "Purchase order line item card extending OpsBaseComponentProps and OpsPolicyCallbacks with thumbnail gallery, variant tags, expandable ProductSubDetailsComponent, quantity editor, and tax calculation.",
  tags: ["Purchase Orders", "Invoicing", "Line Items"],
  props: [
    { name: "item / items / products", type: "PurchaseOrderLineItemData | PurchaseOrderLineItemData[]", required: false, description: "Single line item or array of items rendered as a managed vertical list." },
    { name: "onItemsChange", type: "(items: PurchaseOrderLineItemData[]) => void", required: false, description: "Receives updated line-item arrays after quantity, price, or removal actions." },
    { name: "labels / productDetailsLabels", type: "ProductItemCardLabels / ProductSubDetailsComponentLabels", required: true, description: "Card copy and expanded ProductSubDetailsComponent section labels." },
    { name: "inventoryDialog", type: "PickupLocationInventoryDialogOptions", required: false, description: "Configures the location-scoped Products and Packages modal in expanded inventory details." },
    { name: "isExpanded / onToggleExpand", type: "boolean / () => void", required: false, description: "Controlled accordion state and toggle handler for variant details." },
    { name: "isView / disabled", type: "boolean / boolean", required: false, default: "false", description: "Read-only and disabled interaction flags." },
    { name: "onRemove / onRemoveProduct", type: "callbacks", required: false, description: "Removal callbacks when Delete is pressed." },
    { name: "onQuantityChange / onUpdateProduct", type: "callbacks", required: false, description: "Quantity and unit-price update callbacks." },
    { name: "taxAmount / taxRatePercent / taxPending / taxMessage", type: "number / number / boolean / string", required: false, description: "Line-item tax display overrides." },
    { name: "shippingAddress / deliveryAddress / onTaxCalculated / onTaxChange", type: "TaxAddressInput / callbacks", required: false, description: "Dynamic sales tax calculation inputs and listeners." },
    { name: "chips", type: "readonly OpsChipSpec[]", required: false, description: "Optional custom pills rendered inside the card." },
    { name: "imageGalleryTrigger / onImageClick", type: "ReactNode / (image: OpsImageClickPayload, item?) => void", required: false, description: "Custom gallery trigger and image click handler." },
    { name: "onWarrantyClick / onReturnPolicyClick / onPolicyClose", type: "callbacks (OpsPolicyCallbacks)", required: false, description: "Warranty and return-policy dialog callbacks." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, description: "Hides outer white background card frame (`disabledBgCard`), and forwards standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    name: "ProductItemCard props and line-item data",
    description: "Complete root prop contract and expanded purchase-order line item, nested product/variant records, pricing, inventory, labels, address, and tax shapes.",
    typescriptInterface: `export interface ProductItemCardProps extends OpsBaseComponentProps, ProductItemPolicyCallbacks {
  item?: PurchaseOrderLineItemData;
  items?: PurchaseOrderLineItemData[];
  products?: PurchaseOrderLineItemData[];
  labels: ProductItemCardLabels;
  productDetailsLabels: ProductSubDetailsComponentLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  isExpanded?: boolean;
  isView?: boolean;
  disabled?: boolean;
  onToggleExpand?: () => void;
  onRemove?: () => void;
  onRemoveProduct?: (productId: number, productVariantId?: number) => void;
  onQuantityChange?: (quantity: number) => void;
  onUpdateProduct?: (productId: number, productVariantId: number | undefined, quantity: number, pricePerUnit: number) => void;
  taxAmount?: number;
  taxRatePercent?: number;
  taxPending?: boolean;
  taxMessage?: string;
  imageGalleryTrigger?: ReactNode;
  shippingAddress?: TaxAddressInput;
  deliveryAddress?: TaxAddressInput;
  onTaxCalculated?: (result: TaxCalculationResult) => void;
  onTaxChange?: (amount: number, status: "ready" | "pending" | "needs-address" | "unsupported" | "error") => void;
  onItemsChange?: (items: PurchaseOrderLineItemData[]) => void;
  chips?: readonly OpsChipSpec[];
  onImageClick?: (image: OpsImageClickPayload, item?: PurchaseOrderLineItemData) => void;
  className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean;
}
export interface OpsBaseComponentProps { className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean; }
export interface ProductItemPolicyCallbacks {
  onWarrantyClick?: (warrantyInformation?: string | null, item?: PurchaseOrderLineItemData) => void;
  onReturnPolicyClick?: (returnPolicy?: string | null, returnWindowDays?: number, item?: PurchaseOrderLineItemData) => void;
  onPolicyClose?: (policyId: "warranty" | "returns") => void;
}

export interface PurchaseOrderLineItemData extends RegionFormat {
  productId: number; productVariantId?: number; productTitle?: string; title?: string; brand?: string;
  variantLabel?: string; mainImageUrl?: string; productImageUrl?: string; quantity: number;
  pricePerUnit?: number; currency?: string; currencyCountryCode?: string; amountInMinorUnits?: boolean;
  minorUnits?: number; currencyOptions?: CurrencyOption[]; discount?: number; isDiscountPercent?: boolean;
  totalAvailableStock?: number | null; category?: string; categoryFullPath?: string; taxCategory?: string;
  descriptionHtml?: string; notes?: string; modificationHtml?: string; warrantyInformation?: string; returnPolicy?: string;
  returnPolicies?: Array<{ returnPolicy?: string }>;
  sku?: string; upc?: string; model?: string; hsCode?: string; certificate?: string; condition?: string;
  price?: number; listPrice?: number; finalPrice?: number; timeZone?: string;
  sizeLabel?: string; colorLabel?: string; color?: string; colorHex?: string; material?: string;
  length?: number; breadth?: number; height?: number; weightKgs?: number; itemModified?: boolean;
  packageType?: string; packagingLabel?: string; packageQuantity?: number; packageUnit?: string;
  packageLength?: number; packageBreadth?: number; packageHeight?: number; packageWeightKgs?: number;
  availableQuantity?: number; availableStock?: number; minOrderQuantity?: number; maxOrderQuantity?: number; countryOfManufacture?: string;
  dateOfManufacture?: string; expiryDate?: string; itemAvailableFrom?: string; itemAvailableFromTimezone?: string;
  isFragile?: boolean; requiresShipping?: boolean; isHazardous?: boolean; isAlcohol?: boolean; returnWindowDays?: number;
  pickupLocationQuantities?: Record<number, number>;
  images?: Array<{ url: string; label?: string; name?: string }>;
  pickupLocations?: PurchaseOrderLineItemPickupLocation[];
  pricing?: PurchaseOrderLineItemPricing;
  specifications?: PurchaseOrderLineItemSpecifications;
  packaging?: PurchaseOrderLineItemPackaging;
  availability?: PurchaseOrderLineItemAvailability;
  flags?: PurchaseOrderLineItemFlags;
  description?: PurchaseOrderLineItemDescription;
  product?: PurchaseOrderLineItemProduct;
  variant?: PurchaseOrderLineItemVariant;
  testId?: string;
}
export interface PurchaseOrderLineItemPickupLocation {
  pickupLocationId?: number; locationName?: string; addressNickName?: string;
  pickupLocation?: { pickupLocationId?: number; addressNickName?: string };
  availableStock?: number; packageQuantity?: number | null;
}
export interface PurchaseOrderLineItemProduct extends Partial<Omit<CatalogVariantCore,
  "descriptionHtml" | "notes" | "modificationHtml" | "warrantyInformation" | "returnPolicy" | "totalAvailableStock" | "availableQuantity">> {
  brand?: string; title?: string; categoryFullPath?: string; descriptionHtml?: string; notes?: string;
  modificationHtml?: string; warrantyInformation?: string; returnPolicy?: string;
  returnPolicies?: Array<{ returnPolicy?: string }>;
  totalAvailableStock?: number | null; availableQuantity?: number | null;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: PurchaseOrderLineItemPickupLocation[];
  images?: Array<{ url: string; label?: string }>;
  variants?: Array<PurchaseOrderLineItemVariant & { productVariantId: number }>;
}
export interface PurchaseOrderLineItemVariant extends Partial<Omit<CatalogVariantCore,
  "descriptionHtml" | "notes" | "modificationHtml" | "warrantyInformation" | "returnPolicy" | "totalAvailableStock">> {
  productVariantId?: number; descriptionHtml?: string; notes?: string; modificationHtml?: string;
  images?: Record<string, string>; pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: PurchaseOrderLineItemPickupLocation[];
}
export interface CatalogVariantCore {
  sku?: string; upc?: string; model?: string; hsCode?: string; certificate?: string; condition?: string; taxCategory?: string;
  price?: number; pricePerUnit?: number; listPrice?: number; finalPrice?: number; discount?: number; isDiscountPercent?: boolean;
  currency?: string; currencyCountryCode?: string; amountInMinorUnits?: boolean; minorUnits?: number; currencyOptions?: CurrencyOption[];
  locale?: string; timeZone?: string; currencyDisplay?: "symbol" | "narrowSymbol" | "code";
  sizeLabel?: string; colorLabel?: string; color?: string; colorHex?: string; material?: string;
  length?: number; breadth?: number; height?: number; weightKgs?: number; itemModified?: boolean;
  packageType?: string; packagingLabel?: string; packageQuantity?: number; packageUnit?: string;
  packageLength?: number; packageBreadth?: number; packageHeight?: number; packageWeightKgs?: number;
  availableQuantity?: number; availableStock?: number; totalAvailableStock?: number | null; minOrderQuantity?: number; maxOrderQuantity?: number;
  countryOfManufacture?: string; dateOfManufacture?: string; expiryDate?: string; itemAvailableFrom?: string; itemAvailableFromTimezone?: string;
  isFragile?: boolean; requiresShipping?: boolean; isHazardous?: boolean; isAlcohol?: boolean;
  descriptionHtml?: string | null; modificationHtml?: string | null; notes?: string | null; warrantyInformation?: string | null; returnPolicy?: string | null; returnWindowDays?: number;
}
export interface PurchaseOrderLineItemPricing {
  price?: number; pricePerUnit?: number; listPrice?: number; finalPrice?: number; discount?: number;
  isDiscountPercent?: boolean; currency?: string; currencyCountryCode?: string; amountInMinorUnits?: boolean;
  minorUnits?: number; currencyOptions?: CurrencyOption[]; locale?: string;
}
export interface PurchaseOrderLineItemSpecifications { sizeLabel?: string; colorLabel?: string; color?: string; colorHex?: string; material?: string; length?: number; breadth?: number; height?: number; weightKgs?: number; itemModified?: boolean; }
export interface PurchaseOrderLineItemPackaging { packageType?: string; packagingLabel?: string; packageQuantity?: number; packageUnit?: string; packageLength?: number; packageBreadth?: number; packageHeight?: number; packageWeightKgs?: number; }
export interface PurchaseOrderLineItemAvailability { availableQuantity?: number; availableStock?: number; totalAvailableStock?: number | null; minOrderQuantity?: number; maxOrderQuantity?: number; countryOfManufacture?: string; dateOfManufacture?: string; expiryDate?: string; itemAvailableFrom?: string; itemAvailableFromTimezone?: string; }
export interface PurchaseOrderLineItemFlags { isFragile?: boolean; requiresShipping?: boolean; isHazardous?: boolean; isAlcohol?: boolean; }
export interface PurchaseOrderLineItemDescription { descriptionHtml?: string | null; modificationHtml?: string | null; notes?: string | null; warrantyInformation?: string | null; returnPolicy?: string | null; returnWindowDays?: number; }
export interface ProductItemCardLabels {
  rootAriaLabelTemplate: string; fallbackProductTitleTemplate: string; pickupLocationIndexTemplate: string; pickupLocationIdTemplate: string;
  variantFallbackTemplate: string; dimensionUnit: string; dimensionsTemplate: string; weightUnit: string; weightTemplate: string;
  booleanTrueLabel: string; booleanFalseLabel: string; fragileLabel?: string; requiresShippingLabel?: string;
  hazardousLabel?: string; alcoholLabel?: string; imageGalleryLabels?: ProductImageGalleryLabels;
  productInformationLabels: {
    variantId: string; variant: string; sku: string; catalogPrice: string; variantDiscount: string;
    certificate: string; hsCode: string; country: string; condition: string; dateOfManufacture: string;
    expiryDate: string; availableFrom: string; availableQuantity: string; brand?: string; category?: string;
    taxCategory?: string; material?: string; minOrderQuantity?: string; maxOrderQuantity?: string; returnWindow?: string;
  };
  specificationLabels: {
    dimensions: string; weight: string; colorValue: string; modelAndUpc: string; modified: string;
    alcohol: string; hazardousMaterial: string; packageDimensions?: string; packageWeight?: string; packagingType?: string;
  };
  availabilityLabels: { unavailable: string; inStock: string; outOfStock: string };
  removeItemLabel: string; removeItemAriaLabel: string; quantityLabel: string; quantityAriaLabelTemplate: string;
  decreaseQuantityAriaLabelTemplate: string; increaseQuantityAriaLabelTemplate: string; pricePerUnitLabel: string;
  unitPriceAriaLabelTemplate: string; wasPriceTemplate: string; discountTemplate: string; discountPercentTemplate: string;
  discountAriaLabelTemplate: string; noDiscountLabel: string; discountAppliedTemplate: string; itemTotalLabel: string;
  subtotalLabel: string; taxLabel: string; taxRateLabelTemplate: string; taxPendingLabel: string; totalDiscountLabel: string;
  totalLabel: string; showProductDetailsLabel: string; hideProductDetailsLabel: string;
}
export interface ProductSubDetailsComponentLabels {
  productInformationTitle: string; specificationsTitle: string; inventoryTitle: string; variantDescriptionTitle: string;
  modificationDetailsTitle: string; variantNotesTitle: string; policiesGroupLabel: string; warrantyLabel: string;
  warrantyTitle: string; warrantySubtitle: string; returnPolicyLabel: string; returnPolicyLabelWithDays: string;
  returnPolicyTitle: string; returnPolicySubtitle: string; returnWindowSubtitle: string; returnsUnavailableSubtitle: string;
  openPolicyAriaLabel: string; closePolicyAriaLabel: string; fallbackPolicyTitle: string; descriptionTitle: string;
  variantDiscountAriaLabel: string; discountPercentTemplate: string; discountAmountTemplate: string; countryFlagAriaLabel: string;
  inventoryListLabels: ProductStockLocationListLabels; booleanTrueLabel?: string; booleanFalseLabel?: string;
}
export interface ProductStockLocationListLabels { title: string; locationSingular: string; locationPlural: string; productSingular: string; productPlural: string; packageSingular: string; packagePlural: string; productsLabel: string; packagesLabel: string; unavailableProductSummary: string; incompletePackageSummary: string; unknownCount: string; emptyText: string; summarySeparator: string; inventoryAriaLabel: string; dualCountAtLocationAriaLabel: string; productCountAtLocationAriaLabel: string; unavailableProductCountAtLocationAriaLabel: string; packageCountAtLocationAriaLabel: string; }
export interface TaxAddressInput { postalCode?: string; postal_code?: string; state?: string; city?: string; country?: string; }
export interface TaxCalculationResult {
  taxTotal: number;
  status: "ready" | "pending" | "needs-address" | "unsupported" | "error";
  lines: Array<{ id: string; tax: number; rate_pct: number }>;
  rateByLine: Record<string, number>;
}
export interface TaxLineItemInput { id: string; amount: number; category?: string; title?: string; sku?: string; }
export interface CurrencyOption { value: string; label: string; code: string; symbol: string; name: string; flag: string; }
export interface OpsChipSpec { text?: string; label?: string; color?: string; tone?: "primary" | "info" | "success" | "warning" | "error" | "purple" | "neutral" | "teal" | "cyan" | "indigo" | "orange" | "slate" | "blue" | "green" | "amber" | "rose"; variant?: "soft" | "outlined" | "solid"; }
export interface OpsImageClickPayload { key: string; label: string; url: string; index: number; }
export interface RegionFormat { locale?: string; timeZone?: string; currencyDisplay?: "symbol" | "narrowSymbol" | "code"; }
export interface OpsBaseComponentProps { className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean; }
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export interface ReactElement { type: string | Function; props: Record<string, unknown>; key?: string | null; }
export interface ProductImage { src: string; alt?: string; }`,
  },
};
