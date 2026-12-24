import type { ComponentDoc } from "../../../types";

export const addEditEmailReceiptTemplateApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-email-receipt-template",
  name: "AddEditEmailReceiptTemplate",
  description: "Editable template library with the full HTML and plain-text source, required merge variables, and a live rendered email or receipt preview.",
  tags: ["Email", "Receipt", "HTML", "Templates", "Editor"],
  props: [
    { name: "data", type: "AddEditEmailReceiptTemplateData", required: true, description: "All available templates, the selected template ID, and sample values used by the renderer." },
    { name: "labels", type: "AddEditEmailReceiptTemplateLabels", required: true, description: "Caller-provided names for the editor, fields, navigation, preview tabs, and actions." },
    { name: "onTemplateSelect", type: "(templateId: string) => void", required: true, description: "Changes the active email or receipt template." },
    { name: "onTemplateChange", type: "(templateId, changes) => void", required: true, description: "Reports subject, HTML, or plain-text edits to the host application." },
    { name: "onPreviewValueChange", type: "(variable: string, value: string) => void", required: false, description: "Updates sample merge values shown in the rendered preview." },
    { name: "onSave", type: "(template: EmailReceiptTemplateRecord) => void", required: false, description: "Optional save action for the host application." },
    { name: "disabled / saving", type: "boolean", required: false, description: "Disables editor inputs and reflects an in-progress save." },
  ],
  dataSchema: {
    name: "EmailReceiptTemplateRecord",
    description: "A template record carries the SQL seed fields, full HTML, text fallback, merge-variable contract, and showcase navigation metadata.",
    typescriptInterface: `export interface EmailReceiptTemplateRecord {
  id: string;
  emailKey: string;
  label: string;
  category: string;
  templateType: "email" | "receipt";
  subject: string;
  htmlContent: string;
  plainTextContent: string;
  requiredVariables: readonly string[];
  notes?: string;
}
export interface AddEditEmailReceiptTemplateData {
  templates: readonly EmailReceiptTemplateRecord[];
  selectedTemplateId: string;
  previewValues?: Readonly<Record<string, string>>;
}`,
    fields: [
      { name: "emailKey", type: "string", required: true, description: "Stable SQL template key." },
      { name: "subject", type: "string", required: true, description: "Editable subject line with optional {{merge_variables}}." },
      { name: "htmlContent", type: "string", required: true, description: "Complete HTML template shown in the code editor and rendered in an isolated preview frame." },
      { name: "plainTextContent", type: "string", required: true, description: "Plain-text fallback shown in the editor and text preview." },
      { name: "requiredVariables", type: "readonly string[]", required: true, description: "Merge variable names from the SQL seed contract." },
      { name: "category / templateType", type: "string / 'email' | 'receipt'", required: true, description: "Navigation group and small type label." },
    ],
  },
};
