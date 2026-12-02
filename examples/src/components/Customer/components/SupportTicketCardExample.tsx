import AssignmentReturnOutlined from "@mui/icons-material/AssignmentReturnOutlined";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import PaymentsOutlined from "@mui/icons-material/PaymentsOutlined";
import SupportAgentOutlined from "@mui/icons-material/SupportAgentOutlined";
import { SupportTicketCard, toast } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleTickets } from "../data";

const ticketIcons = [
  <SupportAgentOutlined />,
  <PaymentsOutlined />,
  <Inventory2Outlined />,
  <AssignmentReturnOutlined />,
];

export default function SupportTicketCardExample(): JSX.Element {
  return (
    <div style={{ display: "grid", width: "100%", maxWidth: 1100, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 460px), 1fr))", gap: 16 }}>
      {sampleTickets.map((ticket, index) => (
        <SupportTicketCard
          key={ticket.id}
          data={ticket}
          icon={ticketIcons[index % ticketIcons.length]}
          onClick={(t) => {
            logToShowcaseConsole(`[SupportTicketCard] click: ${t.ticketNumber}`);
            toast.info(`Ticket ${t.ticketNumber}: ${t.summary}`);
          }}
          testId={`support-ticket-card-${ticket.id}`}
        />
      ))}
    </div>
  );
}
