import type { ComponentDoc } from "../../../types";

export const addEditLeadApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-lead",
  name: "AddEditLead",
  description: "Create or edit CRM leads using OpsCards card shells and PolyForm sections for contact, company, ownership, address, and notes, with an unbounded list of additional leads associated with the company.",
  tags: ["Leads", "CRM", "PolyForm", "Create", "Edit"],
  props: [
    { name: "mode / initialValues", type: '"add" | "edit" / Partial<AddEditLeadValues>', required: false, description: "Select create or edit mode and optionally preload a lead." },
    { name: "onSubmit", type: "(values: AddEditLeadValues) => void | Promise<void>", required: false, description: "Receives validated lead contact, company, ownership, address, labels, notes, and all additional company leads." },
    { name: "onCancel / cancelLabel", type: "() => void / string", required: false, description: "Optional cancel button next to Fill test data and Submit." },
    { name: "testData", type: "Partial<AddEditLeadValues>", required: false, description: "Payload used by Fill test data." },
    { name: "disabled / submitLabel / className / style / testId", type: "boolean / string / string / CSSProperties / string", required: false, description: "Disable editing, override submit label, apply root styles, or set `data-testid`/`data-test-id`." },
  ],
  dataSchema: {
    name: "AddEditLeadProps",
    description: "CRM lead editor form payload contract.",
    typescriptInterface: `export interface AddEditLeadProps {
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditLeadValues>;
  onSubmit?: (values: AddEditLeadValues) => void | Promise<void>;
  testData?: Partial<AddEditLeadValues>;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}`,
    fields: [
      { name: "firstName / lastName / email / phone / stage", type: "string", required: true, description: "Required lead identity and stage fields." },
      { name: "company / assignedAgent / address", type: "string / ViewLeadAgent / ViewLeadAddress", required: false, description: "Optional organization, rep ownership, and headquarters address." },
      { name: "additionalLeads", type: "ViewLeadContact[]", required: false, description: "Additional people associated with the company. Add and remove any number of contacts, each with a role, email, phone, country, and pipeline stage." },
    ],
  },
};
