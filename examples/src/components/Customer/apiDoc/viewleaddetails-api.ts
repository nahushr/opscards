import type { ComponentDoc } from "../../../types";

export const viewLeadDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-lead-details",
  name: "ViewLeadDetails",
  description: "Full-width read-only enterprise B2B lead profile with built-in default labels, contact details, additional company leads, pipeline stage, company profile, headquarters address, discovery notes, and audit history.",
  tags: ["CRM", "Leads", "Details", "Pipeline", "Contacts"],
  props: [
    { name: "data", type: "ViewLeadData", required: true, description: "Lead identity, contact information, additional leads associated with the company, company metrics, office location, discovery notes, and audit history." },
    { name: "detailFields", type: "readonly OpsViewDetailField[]", required: false, description: "Cardless title/value rows supplied by the host, each with an optional semantic icon key or icon node." },
    { name: "labels", type: "Partial<ViewLeadLabels>", required: false, description: "Optional overrides for master card titles, field captions, and audit copy (English defaults built in)." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` forwarded to root (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "ViewLeadDetailsProps",
    description: "Read-only CRM lead detail contract.",
    typescriptInterface: `export interface ViewLeadDetailsProps extends OpsBaseComponentProps {
  detailFields?: readonly OpsViewDetailField[];
  data: ViewLeadData;
  labels?: Partial<ViewLeadLabels>;
}`,
    fields: [
      { name: "data", type: "ViewLeadData", required: true, description: "Lead profile, additional company leads, company metadata, address, and audit history." },
    ],
  },
};
