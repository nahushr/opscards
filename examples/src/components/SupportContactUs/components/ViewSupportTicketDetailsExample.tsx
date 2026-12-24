import { ViewSupportTicketDetails, toast, type ThreadCraftComment } from "@simplishelf/opscards";
import { supportTicketDetailsProps } from "../data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function ViewSupportTicketDetailsExample(): JSX.Element {
  return (
    <ViewSupportTicketDetails
      inline
      data={supportTicketDetailsProps}
      onSubmitComment={async (ticket, payload): Promise<ThreadCraftComment> => {
        logToShowcaseConsole(`[ViewSupportTicketDetails] message sent to ${ticket.ticketNumber}: ${payload.text}`);
        toast.success("Message sent.");
        return {
          id: `reply-${Date.now()}`,
          author: ticket.requester?.name ?? "You",
          authorType: "customer",
          isCustomer: true,
          isMine: true,
          text: payload.text,
          createdAt: new Date().toISOString(),
          attachments: payload.attachments,
        };
      }}
      onReact={(ticket, comment, emoji) =>
        logToShowcaseConsole(`[ViewSupportTicketDetails] ${emoji} on comment ${String(comment.id)} for ${ticket.ticketNumber}`)
      }
    />
  );
}
