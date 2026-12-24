import type { ComponentDoc } from "../../../types";

export const addEditSupportTicketApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-support-ticket",
  name: "AddEditSupportTicket",
  description: "Support ticket composer with a rich issue description, configurable platform/category/priority routing, private notes, and multiple file attachments.",
  tags: ["Support", "Ticket", "Attachments", "Form", "Customer Service"],
  props: [
    { name: "mode / initialValues / testData", type: '"add" | "edit" / Partial<AddEditSupportTicketValues>', required: false, description: "Select create or edit mode and provide controlled form values or showcase test data." },
    { name: "platforms / categories / priorities", type: "readonly SupportTicketOption[]", required: false, description: "Host-owned lists for the ticket routing selectors. Categories can include an Other option or additional host-defined choices." },
    { name: "onSubmit", type: "(payload: AddEditSupportTicketSubmitPayload) => void | Promise<void>", required: false, description: "Receives ticket fields plus selected browser File objects." },
    { name: "onAttachmentsChange", type: "(files: readonly File[]) => void", required: false, description: "Called whenever the selected attachment list changes." },
    { name: "labels / icons / disabled / testId", type: "Partial<AddEditSupportTicketLabels> / Partial<AddEditSupportTicketIcons> / boolean / string", required: false, description: "Custom copy and master-card icons, disabled state, and stable test hook." },
  ],
  dataSchema: {
    name: "SupportTicket form data",
    description: "Ticket information is supplied by the host. Status and requester assignment are managed outside this composer. Attachments are returned with the submission payload.",
    typescriptInterface: `export interface AddEditSupportTicketSubmitPayload extends AddEditSupportTicketValues {\n  attachments: File[];\n}`,
    fields: [
      { name: "title / description", type: "string", required: true, description: "Customer issue summary and rich-text description. The editor returns HTML as a string." },
      { name: "platform / category / priority", type: "string", required: false, description: "Host-provided support routing values." },
      { name: "attachments", type: "File[]", required: false, description: "Files selected through the shared PolyForm upload control." },
      { name: "internalNotes", type: "string", required: false, description: "Private support-team context." },
    ],
  },
};

