import type { ComponentDoc } from "../../../types";

export const addEditFulfillmentCenterApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-fulfillment-center",
  name: "AddEditFulfillmentCenter",
  description: "Schema-driven fulfillment-center editor. The host supplies cards, sections, PolyForm FieldType / OpsCards types, DataGrid endpoints, and change handlers.",
  tags: ["Fulfillment", "Pickup Location", "PolyForm", "Create", "Edit", "Address"],
  props: [
    { name: "cards", type: "AddEditProductCardConfig[]", required: false, description: "Caller-owned card and section schema (title, subtitle, icon, sections, fields, and server DataGrid endpoints)." },
    { name: "mode", type: '"add" | "edit"', required: false, default: '"add"', description: "Selects the create or edit heading and action label." },
    { name: "initialValues", type: "Partial<AddEditFulfillmentCenterValues>", required: false, description: "Existing pickup location identity, address, and notes to edit." },
    { name: "onFieldChange", type: "(name: string, value: unknown) => void", required: false, description: "Single form-level change handler receiving the exact dot path and updated value." },
    { name: "onSubmit", type: "(values: AddEditFulfillmentCenterValues) => void | Promise<void>", required: false, description: "Receives the validated, schema-shaped API payload." },
    { name: "onCancel / cancelLabel", type: "() => void / string", required: false, description: "Optional cancel action next to Fill test data and Submit." },
    { name: "testData", type: "Partial<AddEditFulfillmentCenterValues>", required: false, description: "Prop-supplied sample data filled across location details, address, notes, and inventory grids." },
    { name: "disabled / disabledBgCard / submitLabel / className / style / testId", type: "boolean / boolean / string / string / CSSProperties / string", required: false, description: "Disables controls, hides outer white background card frames, overrides submit label, applies root style, or sets `data-testid`/`data-test-id`." },
  ],
  dataSchema: {
    name: "AddEditFulfillmentCenter Schema & Payload",
    description: "Caller-supplied schema and emitted fulfillment center + product/package stock payload.",
    typescriptInterface: `export interface AddEditFulfillmentCenterProps {
  cards?: readonly AddEditProductCardConfig[];
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditFulfillmentCenterValues>;
  onFieldChange?: (name: string, value: unknown) => void;
  onSubmit?: (values: AddEditFulfillmentCenterValues) => void | Promise<void>;
  testData?: Partial<AddEditFulfillmentCenterValues>;
  className?: string;
  style?: CSSProperties;
  disabledBgCard?: boolean;
  testId?: string;
}`,
    fields: [
      { name: "cards[].title / subtitle / icon", type: "ReactNode / ReactNode / string | ReactNode", required: true, description: "Prop-driven card header title, subtitle, and icon." },
      { name: "productStock / packageStock", type: "Record<id, { quantity, lastRestockDate? }>", required: false, description: "Location inventory keyed by productId / packageId." },
    ],
  },
};
