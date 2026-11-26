import type { ComponentDoc } from "../../../types";

export const addEditProductApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-product",
  name: "AddEditProduct",
  description: "Schema-driven product editor. The host supplies every card, section, field type, required rule, default, data source, and custom renderer.",
  tags: ["Product Catalog", "PolyForm", "Create", "Edit", "Variants", "Inventory"],
  props: [
    { name: "cards", type: "AddEditProductCardConfig[]", required: true, description: "Caller-owned card and section schema. Each card defines its title, subtitle, prop-driven icon, optional repeatable config, and sections/fields." },
    { name: "mode", type: '"add" | "edit"', required: false, default: '"add"', description: "Chooses the default top-right submit label for create or edit mode." },
    { name: "initialValues", type: "Partial<AddEditProductValues>", required: false, description: "Initial JSON values matching the field paths provided in cards." },
    { name: "onFieldChange", type: "(name: string, value: unknown) => void", required: false, description: "Single form-level change callback receiving the exact dot path (e.g. variants.0.price, variants.0.images.main) and value, including variant prepend/remove updates." },
    { name: "onSubmit", type: "(values: AddEditProductValues) => void | Promise<void>", required: false, description: "Receives the schema-shaped, validated API payload. Persistence stays with the host app." },
    { name: "onCancel / cancelLabel", type: "() => void / string", required: false, description: "Optional cancel callback and button label." },
    { name: "testData", type: "Partial<AddEditProductValues>", required: false, description: "Prop-supplied sample data filled across regular, repeatable variant, image, and per-variant pickupLocationQuantities grid fields." },
    { name: "onCustomConsoleLog", type: "(values: AddEditProductValues, action?: 'fill-test-data' | 'submit' | 'field-change' | 'click' | 'cancel', detail?: unknown) => void", required: false, description: "Receives full payloads and user interaction telemetry for host console logging." },
    { name: "disabled", type: "boolean", required: false, default: "false", description: "Disables all product fields, variant actions, and submit controls." },
    { name: "submitLabel", type: "string", required: false, description: "Overrides the top-right submit action label." },
    { name: "testId", type: "string", required: false, default: '"add-edit-product"', description: "Root test id; child actions and cards receive stable test ids." },
  ],
  dataSchema: {
    name: "AddEditProduct Schema & Payload",
    description: "Caller-supplied card/section/field schema (AddEditProductCardConfig[]) and the resulting dot-path API payload (AddEditProductValues), including per-variant images and per-variant pickup-location stock.",
    typescriptInterface: `export interface AddEditProductProps {
  cards?: readonly AddEditProductCardConfig[];
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditProductValues>;
  onFieldChange?: (name: string, value: unknown) => void;
  onSubmit?: (values: AddEditProductValues) => void | Promise<void>;
  onCancel?: () => void;
  testData?: Partial<AddEditProductValues>;
  onCustomConsoleLog?: (values: AddEditProductValues, action?: string, detail?: unknown) => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  testId?: string;
}`,
    fields: [
      { name: "cards[].title / subtitle / icon", type: 'ReactNode / ReactNode / string | ReactNode', required: true, description: "Prop-driven card header title, subtitle, and icon." },
      { name: "cards[].repeatable", type: "{ path, itemTitle?, addLabel?, minItems?, testItemCount? }", required: false, description: "Repeats card sections for an array path (e.g. variants). New items prepend at index 0." },
      { name: "field.name / label / type", type: "string / string / FieldType | AddEditProductFieldType", required: true, description: "Dot path (with {index} for repeatable items), field label, and PolyForm or OpsCards field type." },
      { name: "field.endpoint / fetchData", type: "string / (query: AddEditProductDataGridQuery) => Promise<AddEditProductDataGridResult>", required: false, description: "Server endpoint & callback for embedded pickupLocationQuantities datagrids." },
      { name: "variants[].images.<slot>", type: "string", required: false, description: "Variant image slots (main, top, bottom, front, back, right, left, details, defect, additional1-3)." },
      { name: "variants[].pickupLocationQuantities", type: "Record<locationId, { quantity, lastRestockDate? }>", required: false, description: "Per-variant stock and restock date keyed by pickupLocationId." },
    ],
  },
};
