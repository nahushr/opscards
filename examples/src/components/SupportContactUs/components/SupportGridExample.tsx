import { useState } from "react";
import { OpsModal, OpsModalContent, SupportGrid, AddEditSupportTicket, toast, type ThreadCraftComment } from "@simplishelf/opscards";
import { supportGridProps } from "../data/supportgrid-data";
import { addEditSupportTicketProps, getSupportTicketDetails } from "../data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function SupportGridExample(): JSX.Element {
  const [newTicketOpen, setNewTicketOpen] = useState(false);
  return (
    <>
      <SupportGrid
        {...supportGridProps}
        getTicketDetails={getSupportTicketDetails}
        onAddTicket={() => setNewTicketOpen(true)}
        onViewTicket={(row) => logToShowcaseConsole(`[SupportGrid] open ticket thread: ${String(row.number ?? row.id)}`)}
        onSubmitTicketComment={(ticket, payload): ThreadCraftComment => {
          logToShowcaseConsole(`[SupportGrid] reply to ${ticket.ticketNumber}: ${payload.text}`);
          toast.success("Support reply added to the thread.");
          return {
            id: `support-reply-${Date.now()}`,
            author: "Support Team",
            authorType: "support",
            text: payload.text,
            createdAt: new Date().toISOString(),
            attachments: payload.attachments,
          };
        }}
        onReactToTicketComment={(ticket, comment, emoji) => logToShowcaseConsole(`[SupportGrid] reaction ${emoji} on ${ticket.ticketNumber} comment ${String(comment.id)}`)}
      />
      <OpsModal
        open={newTicketOpen}
        onClose={() => setNewTicketOpen(false)}
        title="Create support ticket"
        subtitle="Capture the issue, route it to a queue, and attach helpful files."
        closeButtonLabel="Close ticket form"
        maxWidth="lg"
        fullWidth
        dataTestId="support-grid-new-ticket-modal"
      >
        <OpsModalContent>
          <AddEditSupportTicket
            {...addEditSupportTicketProps}
            onSubmit={async (payload) => {
              await addEditSupportTicketProps.onSubmit?.(payload);
              setNewTicketOpen(false);
            }}
          />
        </OpsModalContent>
      </OpsModal>
    </>
  );
}
