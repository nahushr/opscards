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
    { name: "onWarrantyClick / onReturnPolicyClick", type: "callbacks", required: false, description: "Triggered when policy chips inside the expanded details are clicked." },
    { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Receives every quantity edit, expand toggle, policy click, and removal event." },
  ],
  dataSchema: {
    name: "ProductItemCardData & Labels",
    description: "Purchase order line-item structure and caller-supplied localized label configuration.",
    typescriptInterface: `export interface ProductItemCardProps {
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
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
}`,
    fields: [
      { name: "items[].productId / productVariantId / sku / title", type: "number / string", required: true, description: "Core catalog identifiers and line-item title." },
      { name: "items[].quantity / pricePerUnit", type: "number", required: true, description: "Order quantity and unit cost." },
      { name: "items[].product", type: "ProductDetails", required: false, description: "Nested product metadata surfaced when the accordion expands." },
    ],
  },
};
