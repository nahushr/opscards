import { SupportTicketCard } from "@simplishelf/opscards";
import {
  sampleSupportTicketCardLabels,
  sampleTickets,
  supportTicketCardProps,
} from "../data";

export default function SupportTicketCardExample(): JSX.Element {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 400px), 1fr))",
        gap: 16,
        width: "100%",
      }}
    >
      {sampleTickets.map((ticket) => (
        <SupportTicketCard
          key={ticket.id}
          data={ticket}
          icon={supportTicketCardProps.icon}
          labels={sampleSupportTicketCardLabels}
          testId={`support-ticket-card-${ticket.id}`}
          onClick={supportTicketCardProps.onClick}
        />
      ))}
    </div>
  );
}
