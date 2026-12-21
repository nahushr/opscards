import type { ComponentDoc } from "../../../types";

export const viewProductDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-product-details",
  name: "ViewProductDetails",
  description: "Read-only schema-driven product, variant, policy, inventory, image, notes, and audit activity view.",
  tags: ["Product", "Details", "Variants", "Read-only", "AuditTrail"],
  props: [
    { name: "cards", type: "readonly OpsViewCardConfig[]", required: false, description: "Card schemas contain sections, fields, renderer types, and optional repeatable paths into data." },
    { name: "data", type: "ViewProductDetailsData | Record<string, unknown>", required: true, description: "Product scalar fields, audit metadata, and an array of complete variant records." },
    { name: "detailFields", type: "readonly OpsViewDetailField[]", required: false, description: "Cardless detail rows with caller-controlled title and value plus an optional semantic icon key or icon node. Matching ids hide the corresponding schema fields in the card." },
    { name: "labels / auditLabels", type: "ViewProductDetailsLabels / AuditTrailCardLabels", required: false, description: "Legacy layout copy, field names, audit copy, and empty-value text." },
    { name: "icons", type: "Partial<Record<string, ReactNode | string>>", required: false, description: "Semantic icon key or icon node overrides keyed by card id or field name, including sizeLabel, sku, colorLabel, color, hsCode, condition, and price." },
    { name: "imageGalleryLabels / locationLabels", type: "ProductImageGalleryLabels / ProductStockLocationListLabels", required: false, description: "Full gallery and inventory-location copy forwarded to nested components." },
    { name: "productReview", type: 'Omit<ProductReviewProps, "mode">', required: false, description: "Render product reviews in a separate card with store-mode replies enabled." },
    { name: "inventoryDialog", type: "PickupLocationInventoryDialogOptions", required: false, description: "Configures the location-scoped Products and Packages modal opened from variant inventory chips." },
    { name: "expandedVariantIds / onExpandedVariantIdsChange", type: "readonly (string | number)[] / callback", required: false, description: "Controlled expanded variant identifier list and state callback." },
    { name: "onImageClick / onChipClick", type: "callbacks", required: false, description: "Image event payload and selected chip plus its data field path." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, description: "Card frame, root class, inline style, and root test selector." },
  ],
  dataSchema: {
    name: "ViewProductDetails props, card schema, and product data",
    description: "Root props expand into optional card definitions, primitive field renderer settings, product-level metadata, audit actor/time objects, and every variant's catalog, image, and pickup-location fields.",
    typescriptInterface: `export interface ViewProductDetailsProps extends OpsBaseComponentProps {
  cards?: readonly OpsViewCardConfig[];
  data: ViewProductDetailsData | Readonly<Record<string, JsonValue>>;
  detailFields?: readonly OpsViewDetailField[];
  icons?: Partial<Record<string, ReactNode | string>>;
  auditLabels?: AuditTrailCardLabels;
  labels?: ViewProductDetailsLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  locationLabels?: ProductStockLocationListLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  expandedVariantIds?: readonly (string | number)[];
  onExpandedVariantIdsChange?: (ids: readonly (string | number)[]) => void;
  onImageClick?: (image: OpsImageClickPayload) => void;
  onChipClick?: (chip: OpsChipSpec, fieldName: string) => void;
}

export interface OpsViewDetailField {
  id?: string | number;
  title: ReactNode;
  value: ReactNode;
  icon?: ReactNode | string;
}

export interface ViewProductDetailsData {
  productId?: number; title?: string; brand?: string; taxCategory?: string; categoryFullPath?: string;
  isFragile?: boolean; requiresShipping?: boolean; isHazardous?: boolean; isAlcohol?: boolean;
  minOrderQuantity?: number; maxOrderQuantity?: number; returnWindowDays?: number;
  warrantyInformation?: string; returnPolicy?: string; notes?: string;
  createdBy?: GridAuditActor | string | null; createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null; modifiedAt?: string | number | Date | null;
  variants: readonly ViewProductVariant[];
}
export interface ViewProductVariant extends Partial<CatalogVariantCore> {
  productVariantId?: number; productId?: number;
  packagingType?: string; // Accepted alias for packageType / packagingLabel in image gallery chips.
  descriptionHtml?: string; notes?: string; modificationHtml?: string;
  images?: OpsGalleryImageSource;
  pickupLocationQuantities?: Readonly<Record<number, number>>;
  pickupLocations?: GridProductItemLocation[];
  countryOfManufactureFlag?: string;
}
export interface GridProductItemLocation {
  pickupLocation?: { pickupLocationId?: number; addressNickName?: string };
  pickupLocationId?: number; addressNickName?: string; locationName?: string;
  availableStock?: number; packageQuantity?: number | null;
}
export interface CatalogVariantCore extends RegionFormat, CatalogPricingInfo, CatalogSpecificationInfo,
  CatalogPackagingInfo, CatalogAvailabilityInfo, CatalogFlagsInfo, CatalogDescriptionInfo {
  sku?: string; upc?: string; model?: string; hsCode?: string; certificate?: string; condition?: string; taxCategory?: string;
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

export interface OpsViewCardConfig {
  id: string; title: ReactNode; subtitle?: ReactNode; icon?: OpsIconValue;
  sections: readonly OpsViewSectionConfig[];
  repeatable?: {
    path: string; idField?: string; itemTitleTemplate?: string; expandAriaTemplate?: string;
    collapseAriaTemplate?: string; emptyMessage?: string; itemIcon?: OpsIconValue;
  };
}
export interface OpsViewSectionConfig {
  id?: string; title?: ReactNode; icon?: OpsIconValue; layout?: "grid" | "chips" | "rich" | "stack";
  borderless?: boolean;
  fields: readonly OpsViewFieldConfig[];
}
export interface OpsViewFieldConfig {
  name: string; label?: string;
  type: "text" | "number" | "currency" | "boolean" | "date" | "datetime" | "richtext" | "chip" | "chips" | "color" | "imageGallery" | "locations" | "auditTrail" | "custom";
  icon?: OpsIconValue; fullRow?: boolean; currencyFieldName?: string; tone?: string; color?: string;
  trueLabel?: string; falseLabel?: string; emptyValue?: string; locationTemplate?: string;
  render?: (context: OpsViewFieldContext) => ReactNode;
}
export interface OpsViewFieldContext {
  field: OpsViewFieldConfig; value: JsonValue; record: Readonly<Record<string, JsonValue>>;
  rootData: Readonly<Record<string, JsonValue>>; index?: number;
}
export type OpsIconValue = ReactNode | string;
export interface AuditTrailCardLabels {
  title: string; createdBy: string; modifiedBy: string; emptyValue: string; locale?: string; timeZone?: string;
}
export interface GridAuditActor {
  name?: string | null; firstName?: string | null; lastName?: string | null; email?: string | null;
  emailAddress?: string | null; loginName?: string | null; avatarUrl?: string | null;
  profilePicture?: string | null; profilePictureUrl?: string | null; photoUrl?: string | null; imageUrl?: string | null;
}
export interface ViewProductDetailsLabels {
  productTitle: string; productSubtitle: string; variantsTitle: string; variantsSubtitle: string;
  variantDetailsTitle: string; notesTitle: string; notesSubtitle: string; audit: AuditTrailCardLabels;
  pricingTitle: string; availabilityTitle: string; imagesTitle: string; warrantyTitle: string;
  returnPolicyTitle: string; descriptionTitle: string; modificationTitle: string; variantNotesTitle: string;
  variantTemplate: string; expandVariantTemplate: string; collapseVariantTemplate: string; locationTemplate: string;
  emptyVariants: string; emptyValue: string; yes: string; no: string;
  fields: {
    title: string; brand: string; taxCategory: string; category: string; isFragile: string;
    requiresShipping: string; isHazardous: string; isAlcohol: string; minOrderQuantity: string;
    maxOrderQuantity: string; returnWindowDays: string; sizeLabel: string; sku: string; color: string;
    colorLabel: string; certificate: string; hsCode: string; expiryDate: string; dateOfManufacture: string;
    condition: string; countryOfManufacture: string; model: string; upc: string; itemModified: string;
    currency: string; price: string; discount: string; isDiscountPercent: string; length: string;
    breadth: string; height: string; weightKgs: string; availableQuantity: string;
    itemAvailableFrom: string; itemAvailableFromTimezone: string;
  };
}
export interface ProductStockLocationListLabels {
  title: string; locationSingular: string; locationPlural: string; productSingular: string; productPlural: string;
  packageSingular: string; packagePlural: string; productsLabel: string; packagesLabel: string;
  unavailableProductSummary: string; incompletePackageSummary: string; unknownCount: string; emptyText: string;
  summarySeparator: string; inventoryAriaLabel: string; dualCountAtLocationAriaLabel: string;
  productCountAtLocationAriaLabel: string; unavailableProductCountAtLocationAriaLabel: string;
  packageCountAtLocationAriaLabel: string;
}
export interface OpsChipSpec { text?: string; label?: string; color?: string; tone?: string; variant?: string; }
export interface OpsImageClickPayload { key: string; label: string; url: string; index: number; }
export type OpsGalleryImageSource = Readonly<Record<string, string>> | readonly (OpsGalleryImageInput | string)[];
export interface OpsGalleryImageInput { src?: string; alt?: string; url?: string; label?: string; name?: string; key?: string; }
export interface ProductImageGalleryLabels { [label: string]: string | Readonly<Record<string, string>>; }
export interface OpsBaseComponentProps { className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean; }
export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonObject | readonly JsonValue[];
export interface JsonObject { readonly [key: string]: JsonValue; }
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export interface ReactElement { type: string | Function; props: Readonly<Record<string, JsonValue>>; key?: string | null; }
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }`,
  },
};
