import type { ComponentDoc } from "../../../types";

export const viewSupportTicketDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-support-ticket-details",
  name: "ViewSupportTicketDetails",
  description: "Ticket context modal with status, SLA, requester, attachments, and an interactive threaded conversation using the shared OpsCards discussion component.",
  tags: ["Support", "Ticket", "Thread", "Attachments", "Modal"],
  props: [
    { name: "data", type: "SupportTicketDetailsData", required: true, description: "Full caller-owned ticket metadata, attachment list, and thread comments." },
    { name: "open / onClose", type: "boolean / () => void", required: false, description: "Modal visibility and close callback. The component opens by default for standalone showcase use." },
    { name: "onSubmitComment", type: "(ticket, payload) => Promise<ThreadCraftComment | void>", required: false, description: "Optional backend callback for support replies and reply attachments." },
    { name: "onReact / currentUser / labels / testId", type: "callbacks / string / labels / string", required: false, description: "Discussion reactions, composer identity, copy overrides, and test hook." },
  ],
  dataSchema: {
    name: "SupportTicketDetailsData",
    description: "Ticket description and service metadata plus the first page of thread comments and attachments.",
    typescriptInterface: `export interface SupportTicketDetailsData {\n  ticketNumber: string; title: string; status: string;\n  description?: string; priority?: string; category?: string; platform?: string;\n  requester?: { name?: string; email?: string; avatarUrl?: string };\n  attachments?: readonly AttachmentItem[]; comments: readonly ThreadCraftComment[];\n}`,
    fields: [
      { name: "ticketNumber / title / status", type: "string", required: true, description: "Primary ticket identity and workflow state." },
      { name: "requester", type: "object", required: false, description: "Requester identity used as the conversation author and current-user fallback." },
      { name: "slaDueAt / createdAt / updatedAt", type: "string | Date", required: false, description: "Ticket timing and service target metadata." },
      { name: "attachments", type: "readonly AttachmentItem[]", required: false, description: "Files attached to the ticket request." },
      { name: "comments", type: "readonly ThreadCraftComment[]", required: true, description: "Customer and support replies displayed by ThreadDiscussion." },
    ],
  },
};

