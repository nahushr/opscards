import type { ComponentDoc } from "../../../types";

export const addEditPurchaseOrderApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-purchase-order",
  name: "AddEditPurchaseOrder",
  description: "Schema-driven purchase order editor. The host supplies cards, sections, PolyForm FieldTypes, custom product/financial renderers, and change handlers.",
  tags: ["Purchase Orders", "PolyForm", "Create", "Edit", "Procurement"],
  props: [
    { name: "cards", type: "AddEditProductCardConfig[]", required: false, description: "Caller-owned card and section schema (title, subtitle, icon, sections, and fields)." },
    { name: "mode / initialValues", type: '"add" | "edit" / Partial<AddEditPurchaseOrderValues>', required: false, description: "Select create or edit mode and optionally preload an existing purchase order." },
    { name: "onFieldChange", type: "(name: string, value: unknown) => void", required: false, description: "Single form-level change callback receiving the exact dot path and updated value." },
    { name: "catalog", type: "readonly ProductPickerProduct[]", required: false, description: "Products and variants available in the product picker." },
    { name: "itemsIntegration", type: "PurchaseOrderItemsIntegration", required: false, description: "Connect a custom picker, tax calculator, shipping optimizer, and tenant-scoped inventory API." },
    { name: "onSubmit", type: "(values: AddEditPurchaseOrderValues) => void | Promise<void>", required: false, description: "Receives validated PO fields, item lines, delivery address, financial breakdown, terms, and notes." },
    { name: "testData", type: "Partial<AddEditPurchaseOrderValues>", required: false, description: "Payload used by Fill test data." },
    { name: "onCustomConsoleLog", type: "(values: AddEditPurchaseOrderValues, action?: string, detail?: unknown) => void", required: false, description: "Receives every field change, button click, test-data fill, and submit payload." },
    { name: "disabled / submitLabel", type: "boolean / string", required: false, description: "Disable editing or override the top-right submit label." },
  ],
  dataSchema: {
    name: "AddEditPurchaseOrder Schema & Payload",
    description: "Caller-supplied card/section/field schema and emitted purchase order JSON payload.",
    typescriptInterface: `export interface AddEditPurchaseOrderProps {
  cards?: readonly AddEditProductCardConfig[];
  catalog?: readonly ProductPickerProduct[];
  itemsIntegration?: PurchaseOrderItemsIntegration;
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditPurchaseOrderValues>;
  onFieldChange?: (name: string, value: unknown) => void;
  onSubmit?: (values: AddEditPurchaseOrderValues) => void | Promise<void>;
  testData?: Partial<AddEditPurchaseOrderValues>;
  onCustomConsoleLog?: (values: AddEditPurchaseOrderValues, action?: string, detail?: unknown) => void;
}`,
    fields: [
      { name: "cards[].title / subtitle / icon", type: "ReactNode", required: true, description: "Prop-driven card header title, subtitle, and icon." },
      { name: "products / orderSummary", type: "AddEditProductFieldType.Custom", required: true, description: "Line-item editor and financial summary cards wired to the PO payload." },
    ],
  },
};
