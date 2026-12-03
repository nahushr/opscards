import type { ComponentDoc } from "../../../types";

export const viewProductDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-product-details",
  name: "ViewProductDetails",
  description: "Read-only schema-driven product, variant, policy, inventory, image, notes, and audit activity view extending OpsViewDetailsBaseProps.",
  tags: ["Product", "Details", "Variants", "Read-only", "AuditTrail"],
  props: [
    { name: "cards", type: "readonly OpsViewCardConfig[]", required: false, description: "Schema-driven cards, icons, sections, field types, and repeatable variant cards." },
    { name: "data", type: "ViewProductDetailsData | Record<string, unknown>", required: true, description: "Product info, variants (extending CatalogVariantCore), policies, notes, and OpsAuditMetadata." },
    { name: "labels / auditLabels", type: "ViewProductDetailsLabels / AuditTrailCardLabels", required: false, description: "Optional section titles, field labels, audit copy, and empty values (English defaults built in)." },
    { name: "icons", type: "Partial<Record<string, ReactNode | string>>", required: false, description: "Per-card/section icon overrides." },
    { name: "imageGalleryLabels / locationLabels", type: "ProductImageGalleryLabels / ProductStockLocationListLabels", required: false, description: "Optional label overrides forwarded to ProductDetailsPhotoGallery and ProductStockLocationList (English defaults built in)." },
    { name: "expandedVariantIds / onExpandedVariantIdsChange", type: "readonly (string | number)[] / callback", required: false, description: "Controlled variant accordion state." },
    { name: "onImageClick / onChipClick", type: "(image: OpsImageClickPayload) => void / (chip: OpsChipSpec, fieldName: string) => void", required: false, description: "Interaction callbacks for gallery images and status chips." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, default: 'testId: "view-product-details"', description: "Hides outer white card frames (`disabledBgCard`), and forwards standard OpsBaseComponentProps layout and testability attributes to cards, variant accordions, fields, galleries, locations, and audit trail." },
  ],
  dataSchema: {
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// OpsViewDetailsBaseProps<TData>, OpsAuditMetadata, CatalogVariantCore, CatalogFlagsInfo,
// CatalogAvailabilityInfo, CatalogDescriptionInfo, OpsGalleryImageSource, OpsStockLocationEntry

export interface ViewProductDetailsProps
  extends Omit<
    OpsViewDetailsBaseProps<ViewProductDetailsData | Record<string, unknown>>,
    "expandedIds" | "onExpandedIdsChange"
  > {
  labels?: ViewProductDetailsLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  locationLabels?: ProductStockLocationListLabels;
  expandedVariantIds?: readonly (string | number)[];
  onExpandedVariantIdsChange?: (ids: readonly (string | number)[]) => void;
}

export interface ViewProductVariant extends Partial<CatalogVariantCore> {
  productVariantId?: number;
  productId?: number;
  images?: OpsGalleryImageSource;
  pickupLocations?: OpsStockLocationEntry[];
  countryOfManufactureFlag?: string;
}

export interface ViewProductDetailsData
  extends OpsAuditMetadata,
    Partial<CatalogFlagsInfo>,
    Partial<Pick<CatalogAvailabilityInfo, "minOrderQuantity" | "maxOrderQuantity">>,
    Partial<Pick<CatalogDescriptionInfo, "returnWindowDays">> {
  productId?: number;
  title?: string;
  brand?: string;
  taxCategory?: string;
  categoryFullPath?: string;
  warrantyInformation?: string;
  returnPolicy?: string;
  notes?: string;
  variants: readonly ViewProductVariant[];
}`,
  },
};
