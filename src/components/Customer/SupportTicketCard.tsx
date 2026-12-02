import type { ReactNode } from "react";
import { OpsText } from "../Primitives/typography";
import { AppLink } from "../Primitives/inputs";
import type { OpsCardProps, SupportTicketCardData } from "../../types";
import { formatOpsDateTime, formatOpsPhoneDisplay } from "../../utils/formatters";
import { Avatar, CardFrame, Eyebrow, Icon, Pill, getStatusTone } from "../Content/shared";

export interface SupportTicketCardLabels {
  supportRequest: string;
  priorityTemplate: string;
  ticketAriaTemplate: string;
  fallbackRequester: string;
  callAriaTemplate: string;
  countryFlagAriaTemplate: string;
  emailAriaTemplate: string;
  assignedToTemplate: string;
  unassigned: string;
}

export const DEFAULT_SUPPORT_TICKET_CARD_LABELS: SupportTicketCardLabels = {
  supportRequest: "Support request",
  priorityTemplate: "{priority} priority",
  ticketAriaTemplate: "Ticket {ticketNumber}: {summary}",
  fallbackRequester: "Customer",
  callAriaTemplate: "Call {value}",
  countryFlagAriaTemplate: "{countryCode} flag",
  emailAriaTemplate: "Email {value}",
  assignedToTemplate: "Assigned to {assignee}",
  unassigned: "Unassigned",
};

export type SupportTicketCardProps = OpsCardProps<SupportTicketCardData> & {
  labels?: Partial<SupportTicketCardLabels>;
  /** Custom icon rendered in the support request header. Defaults to a headset. */
  icon?: ReactNode;
  testId?: string;
};

const interpolate = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

export function SupportTicketCard({ data, labels: suppliedLabels, icon, className, style, testId = "support-ticket-card", ...props }: SupportTicketCardProps) {
  const labels: SupportTicketCardLabels = { ...DEFAULT_SUPPORT_TICKET_CARD_LABELS, ...suppliedLabels };
  const status = data.status.replace(/-/g, " ");
  const priorityTone = data.priority?.toLowerCase() === "urgent" ? "red" : data.priority?.toLowerCase() === "high" ? "amber" : "neutral";
  const requesterPhone = data.requester?.phone?.trim();
  const requesterEmail = data.requester?.email?.trim();
  const phoneDisplay = requesterPhone
    ? formatOpsPhoneDisplay(requesterPhone, data.requester?.phoneCountryCode)
    : undefined;

  return (
    <CardFrame
      {...props}
      data={data}
      variant="ticket"
      className={`ops-ticket-card ${className ?? ""}`.trim()}
      style={{ ...style, display: "flex", flexDirection: "column" }}
      ariaLabel={interpolate(labels.ticketAriaTemplate, { ticketNumber: data.ticketNumber, summary: data.summary })}
      data-testid={testId}
      data-test-id={testId}
      allowNestedInteractions
    >
      <div className="ops-ticket-card__header">
        <div className="ops-ticket-card__id"><span className="ops-icon-tile ops-icon-tile--sage">{icon ?? <Icon name="headset" />}</span><div><Eyebrow>{labels.supportRequest}</Eyebrow><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{data.ticketNumber}</OpsText></div></div>
        <Pill tone={getStatusTone(status)} dot>{status}</Pill>
      </div>
      <OpsText kind="heading" component="h3" className="ops-ticket-card__title">{data.summary}</OpsText>
      <div className="ops-ticket-card__meta">
        {data.category && <OpsText kind="inherit" component="span" className="ops-ticket-card__category">{data.category}</OpsText>}
        {data.priority && <Pill tone={priorityTone}>{interpolate(labels.priorityTemplate, { priority: data.priority })}</Pill>}
      </div>
      <div className="ops-ticket-card__footer">
        <div className="ops-ticket-card__requester">
          {data.requester && <Avatar name={data.requester.name} src={data.requester.avatarUrl} size="small" />}
          <div className="ops-ticket-card__requester-copy">
            <OpsText kind="inherit" component="span" className="ops-ticket-card__requester-name">{data.requester?.name ?? labels.fallbackRequester}</OpsText>
            {(phoneDisplay?.display || requesterEmail) && (
              <div className="ops-ticket-card__contacts">
                {phoneDisplay?.display && requesterPhone && (
                  <AppLink
                    className="ops-ticket-card__contact"
                    href={`tel:${requesterPhone.replace(/[^+\d]/gu, "")}`}
                    aria-label={interpolate(labels.callAriaTemplate, { value: phoneDisplay.display })}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <Icon name="phone" size={13} />
                    {phoneDisplay.flag && <OpsText kind="inherit" component="span" role="img" aria-label={interpolate(labels.countryFlagAriaTemplate, { countryCode: phoneDisplay.countryCode ?? "" })}>{phoneDisplay.flag}</OpsText>}
                    <OpsText kind="inherit" component="span">{phoneDisplay.display}</OpsText>
                  </AppLink>
                )}
                {requesterEmail && (
                  <AppLink
                    className="ops-ticket-card__contact"
                    href={`mailto:${requesterEmail}`}
                    aria-label={interpolate(labels.emailAriaTemplate, { value: requesterEmail })}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <Icon name="mail" size={13} />
                    <OpsText kind="inherit" component="span">{requesterEmail}</OpsText>
                  </AppLink>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="ops-ticket-card__footer-meta">
          <OpsText kind="inherit" component="span" className="ops-ticket-card__assignee">{data.assignee ? interpolate(labels.assignedToTemplate, { assignee: data.assignee }) : labels.unassigned}<Icon name="arrow-up-right" size={15} /></OpsText>
          <OpsText kind="inherit" component="span" className="ops-ticket-card__created"><Icon name="clock" size={14} />{formatOpsDateTime(data.createdAt, data.locale, data.timeZone, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</OpsText>
        </div>
      </div>
    </CardFrame>
  );
}
