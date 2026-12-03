import type { ComponentDoc } from "../../../types";

export const addEditProductApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-product",
  name: "AddEditProduct",
  description: "Schema-driven product editor extending OpsAddEditFormProps. The host supplies cards, sections, field types, validation rules, and data sources.",
  tags: ["Product Catalog", "PolyForm", "Create", "Edit", "Variants", "Inventory"],
  props: [
    { name: "cards", type: "readonly AddEditProductCardConfig[]", required: true, description: "Caller-owned card and section schema defining fields, icons, and repeatable variant groups." },
    { name: "mode", type: '"add" | "edit"', required: false, default: '"add"', description: "Selects create vs. edit submit labeling (inherited from OpsAddEditFormProps)." },
    { name: "initialValues / testData", type: "Partial<AddEditProductValues>", required: false, description: "Initial form values matching schema paths and optional sample prefill payload." },
    { name: "onFieldChange / onSubmit / onCancel", type: "callbacks", required: false, description: "Form change, validated submit, and cancel callbacks." },
    { name: "pickupLocationGridProps", type: "Partial<PickupLocationGridProps>", required: false, description: "Props forwarded to embedded PickupLocationGrid DataGrid fields." },
    { name: "disabled / submitLabel / cancelLabel", type: "boolean / string / string", required: false, description: "Disables fields and overrides action labels." },
    { name: "successMessage / errorMessage / dataPreview", type: "string / string / unknown", required: false, description: "Feedback messages and optional JSON schema preview." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, default: 'testId: "add-edit-product"', description: "Hides outer white background card frames (`disabledBgCard`), and forwards standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// OpsAddEditFormProps<TValues, TCard>, OpsFormDataGridFieldContext<TCol>, OpsOption, OpsDataGridQuery, OpsDataGridResult

export interface AddEditProductProps
  extends OpsAddEditFormProps<AddEditProductValues, AddEditProductCardConfig> {
  pickupLocationGridProps?: Partial<PickupLocationGridProps>;
}

export type AddEditProductValues = Record<string, any>;
export type AddEditProductOption = OpsOption;
export type AddEditProductDataGridQuery = OpsDataGridQuery;
export type AddEditProductDataGridResult = OpsDataGridResult;

export interface ProductFormFieldContext
  extends OpsFormDataGridFieldContext<PickupLocationGridColumn> {
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
}

export interface AddEditProductCardConfig {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  dataTestId?: string;
  icon?: ReactNode | "inventory" | "sell" | "notes" | "location" | "package" | "warehouse" | "order" | "delivery" | "items" | "financials";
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

export interface AddEditProductSectionConfig {
  id?: string;
  title?: string;
  fields: readonly AddEditProductFieldConfig[];
}`,
  },
};
