import { OpsText } from "../Primitives/typography";
import type { OpsCardProps, SupportTicketCardData } from "../../types";
import { formatOpsDateTime, formatOpsPhone } from "../../utils/formatters";
import { Avatar, CardFrame, Eyebrow, Icon, Pill, getStatusTone } from "../Content/shared";

export type SupportTicketCardProps = OpsCardProps<SupportTicketCardData>;

export function SupportTicketCard({ data, ...props }: SupportTicketCardProps) {
  const status = data.status.replace(/-/g, " ");
  const priorityTone = data.priority?.toLowerCase() === "urgent" ? "red" : data.priority?.toLowerCase() === "high" ? "amber" : "neutral";

  return (
    <CardFrame
      data={data}
      variant="ticket"
      className="ops-ticket-card"
      style={{ display: "flex", flexDirection: "column" }}
      ariaLabel={`Ticket ${data.ticketNumber}: ${data.summary}`}
      {...props}
    >
      <div className="ops-ticket-card__header">
        <div className="ops-ticket-card__id"><span className="ops-icon-tile ops-icon-tile--blue"><Icon name="headset" /></span><div><Eyebrow>SUPPORT REQUEST</Eyebrow><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{data.ticketNumber}</OpsText></div></div>
        <Pill tone={getStatusTone(status)} dot>{status}</Pill>
      </div>
      <OpsText kind="heading" component="h3" className="ops-ticket-card__title">{data.summary}</OpsText>
      <div className="ops-ticket-card__meta">
        {data.category && <OpsText kind="inherit" component="span" className="ops-ticket-card__category">{data.category}</OpsText>}
        {data.priority && <Pill tone={priorityTone}>{data.priority} priority</Pill>}
        <OpsText kind="inherit" component="span" className="ops-ticket-card__created"><Icon name="clock" size={15} />{formatOpsDateTime(data.createdAt, data.locale, data.timeZone, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</OpsText>
      </div>
      <div className="ops-ticket-card__footer">
        <div className="ops-ticket-card__requester">
          {data.requester && <Avatar name={data.requester.name} size="small" />}
          <OpsText kind="inherit" component="span">{data.requester?.name ?? "Customer"}{data.requester?.phone ? <OpsText kind="caption" component="small">{formatOpsPhone(data.requester.phone, data.requester.phoneCountryCode)}</OpsText> : null}</OpsText>
        </div>
        <OpsText kind="inherit" component="span" className="ops-ticket-card__assignee">{data.assignee ? `Assigned to ${data.assignee}` : "Unassigned"}<Icon name="arrow-up-right" size={15} /></OpsText>
      </div>
    </CardFrame>
  );
}
