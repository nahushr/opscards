import type { ComponentDoc } from "../../../types";

export const supportTicketCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "support-ticket-card",
  name: "SupportTicketCard",
  description: "Operations support ticket card displaying priority level, ticket ID, customer contact, status badge, and built-in default labels.",
  tags: ["Support", "Tickets", "Customer Service"],
  props: [
    { name: "data", type: "SupportTicketCardData", required: true, description: "Ticket record with priority, contact info, and status." },
    { name: "labels", type: "Partial<SupportTicketCardLabels>", required: false, description: "Optional overrides for ticket context, priorities, requester fallbacks, and assignment state." },
    { name: "icon", type: "ReactNode", required: false, description: "Any custom icon element for the support request header. Defaults to a headset icon." },
    { name: "onClick", type: "(data: SupportTicketCardData) => void", required: false, description: "Selection click handler." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root layout class, style, and `data-testid` / `data-test-id` attribute." },
  ],
  dataSchema: {
    name: "SupportTicketCardProps",
    description: "Support ticket card data and interaction contract.",
    typescriptInterface: `export type SupportTicketCardProps = OpsCardProps<SupportTicketCardData> & {
  labels?: Partial<SupportTicketCardLabels>;
  icon?: ReactNode;
  testId?: string;
};`,
    fields: [
      { name: "data.ticketNumber / summary / status / priority", type: "string", required: true, description: "Ticket reference, title, status, and priority." },
    ],
  },
};
