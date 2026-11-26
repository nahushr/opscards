import type { ComponentDoc } from "../../../types";

export const addEditPackageApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-package",
  name: "AddEditPackage",
  description: "Schema-driven package editor. The host supplies every card, section, PolyForm FieldType / OpsCards type, required rule, default, singular DataGrid endpoint, and change handler.",
  tags: ["Packaging", "PolyForm", "Create", "Edit", "Inventory"],
  props: [
    { name: "cards", type: "AddEditProductCardConfig[]", required: false, description: "Caller-owned card and section schema (title, subtitle, icon, sections, fields, and server DataGrid endpoints)." },
    { name: "mode", type: '"add" | "edit"', required: false, default: '"add"', description: "Switches the form submit action between create and edit." },
    { name: "initialValues", type: "Partial<AddEditPackageValues>", required: false, description: "Initial JSON values matching the field paths provided in cards." },
    { name: "onFieldChange", type: "(name: string, value: unknown) => void", required: false, description: "Single form-level change handler receiving the exact dot path and updated value." },
    { name: "onSubmit", type: "(values: AddEditPackageValues) => void | Promise<void>", required: false, description: "Receives the validated, schema-shaped API payload." },
    { name: "onCancel / cancelLabel", type: "() => void / string", required: false, description: "Optional cancel action displayed next to Fill test data and Submit." },
    { name: "testData", type: "Partial<AddEditPackageValues>", required: false, description: "Prop-supplied sample data filled across regular, image, and pickupLocationQuantities grid fields." },
    { name: "onCustomConsoleLog", type: "(values: AddEditPackageValues, action?: string, detail?: unknown) => void", required: false, description: "Receives every field change, button click, fill-test-data, and submit payload." },
    { name: "disabled / submitLabel / testId", type: "boolean / string / string", required: false, description: "Disables controls, overrides submit label, or sets root data-test-id." },
  ],
  dataSchema: {
    name: "AddEditPackage Schema & Payload",
    description: "Caller-supplied card/section/field schema and emitted package + pickup-location inventory JSON payload.",
    typescriptInterface: `export interface AddEditPackageProps {
  cards?: readonly AddEditProductCardConfig[];
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditPackageValues>;
  onFieldChange?: (name: string, value: unknown) => void;
  onSubmit?: (values: AddEditPackageValues) => void | Promise<void>;
  testData?: Partial<AddEditPackageValues>;
  onCustomConsoleLog?: (values: AddEditPackageValues, action?: string, detail?: unknown) => void;
}`,
    fields: [
      { name: "cards[].title / subtitle / icon", type: "ReactNode / ReactNode / string | ReactNode", required: true, description: "Prop-driven card header title, subtitle, and icon." },
      { name: "field.name / label / type", type: "string / string / FieldType | AddEditProductFieldType", required: true, description: "Dot path, label, and PolyForm FieldType or AddEditProductFieldType.DataGrid." },
      { name: "pickupLocationQuantities", type: "Record<locationId, { quantity, lastRestockDate? }>", required: false, description: "Stock and restock date keyed by pickupLocationId." },
    ],
  },
};
