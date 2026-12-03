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
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// OpsBaseComponentProps, OpsPolicyCallbacks, OpsChipSpec, OpsImageClickPayload,
// CatalogPricingInfo, CatalogSpecificationInfo, CatalogPackagingInfo,
// CatalogAvailabilityInfo, CatalogFlagsInfo, CatalogDescriptionInfo

export interface ProductItemCardProps
  extends OpsBaseComponentProps,
    OpsPolicyCallbacks<PurchaseOrderLineItemData> {
  item?: PurchaseOrderLineItemData;
  items?: PurchaseOrderLineItemData[];
  products?: PurchaseOrderLineItemData[];
  labels: ProductItemCardLabels;
  productDetailsLabels: ProductSubDetailsComponentLabels;
  isExpanded?: boolean;
  isView?: boolean;
  disabled?: boolean;
  onToggleExpand?: () => void;
  onRemove?: () => void;
  onRemoveProduct?: (productId: number, productVariantId?: number) => void;
  onQuantityChange?: (quantity: number) => void;
  onUpdateProduct?: (productId: number, productVariantId: number | undefined, quantity: number, pricePerUnit: number) => void;
  onItemsChange?: (items: PurchaseOrderLineItemData[]) => void;
  chips?: readonly OpsChipSpec[];
  imageGalleryTrigger?: ReactNode;
  onImageClick?: (image: OpsImageClickPayload, item?: PurchaseOrderLineItemData) => void;
  taxAmount?: number;
  taxRatePercent?: number;
  taxPending?: boolean;
  taxMessage?: string;
  shippingAddress?: TaxAddressInput;
  deliveryAddress?: TaxAddressInput;
  onTaxCalculated?: (result: TaxCalculationResult) => void;
  onTaxChange?: (amount: number, status: "ready" | "pending" | "needs-address" | "unsupported" | "error") => void;
}

export interface PurchaseOrderLineItemData extends Partial<CatalogVariantCore> {
  productId: number;
  productVariantId?: number;
  brand?: string;
  title?: string;
  category?: string;
  quantity: number;
  mainImageUrl?: string;
  images?: Array<{ url: string; label?: string; name?: string }>;
  pickupLocations?: OpsStockLocationEntry[];
  pricing?: CatalogPricingInfo;
  specifications?: CatalogSpecificationInfo;
  packaging?: CatalogPackagingInfo;
  availability?: CatalogAvailabilityInfo;
  flags?: CatalogFlagsInfo;
  description?: CatalogDescriptionInfo;
}`,
  },
};
