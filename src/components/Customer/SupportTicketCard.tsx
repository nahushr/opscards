import type { ReactNode } from "react";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import DevicesOutlinedIcon from "@mui/icons-material/DevicesOutlined";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import { OpsText } from "../Primitives/typography";
import { AppLink } from "../Primitives/inputs";
import type { OpsCardProps, SupportTicketCardData } from "../../types";
import { formatOpsDateTime, formatOpsPhoneDisplay } from "../../utils/formatters";
import { Avatar, CardFrame, Pill, getStatusTone } from "../Content/shared";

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
  slaDueLabel?: string;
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
  slaDueLabel: "SLA due",
};

export interface ExtendedSupportTicketCardData extends SupportTicketCardData {
  platform?: string;
  slaDueAt?: string | Date;
  commentCount?: number;
  attachmentCount?: number;
}

export type SupportTicketCardProps = OpsCardProps<ExtendedSupportTicketCardData> & {
  labels?: Partial<SupportTicketCardLabels>;
  /** Custom icon rendered in the support request header. Defaults to a headset. */
  icon?: ReactNode;
  testId?: string;
};

const interpolate = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

export function SupportTicketCard({
  data,
  labels: suppliedLabels,
  icon,
  className,
  style,
  testId = "support-ticket-card",
  ...props
}: SupportTicketCardProps) {
  const labels: SupportTicketCardLabels = { ...DEFAULT_SUPPORT_TICKET_CARD_LABELS, ...suppliedLabels };
  const status = data.status.replace(/-/g, " ");
  const priorityLower = data.priority?.toLowerCase() ?? "";
  const priorityTone =
    priorityLower === "urgent" ? "red" : priorityLower === "high" ? "amber" : priorityLower === "low" ? "neutral" : "green";
  const requesterPhone = data.requester?.phone?.trim();
  const requesterEmail = data.requester?.email?.trim();
  const phoneDisplay = requesterPhone
    ? formatOpsPhoneDisplay(requesterPhone, data.requester?.phoneCountryCode)
    : undefined;
  const slaDueDisplay = data.slaDueAt
    ? formatOpsDateTime(
        data.slaDueAt instanceof Date ? data.slaDueAt.toISOString() : data.slaDueAt,
        data.locale,
        data.timeZone,
        { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" },
      )
    : undefined;
  const hasMetaGrid = Boolean(data.platform || data.timeZone || slaDueDisplay || data.commentCount != null || data.attachmentCount != null);

  return (
    <CardFrame
      {...props}
      data={data}
      variant="ticket"
      className={className}
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 14,
        height: "100%",
        padding: 18,
        border: "1px solid #d6e5dc",
        borderRadius: 14,
        background: "#fff",
        boxSizing: "border-box",
        ...style,
      }}
      ariaLabel={interpolate(labels.ticketAriaTemplate, { ticketNumber: data.ticketNumber, summary: data.summary })}
      data-testid={testId}
      data-test-id={testId}
      allowNestedInteractions
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {/* Header: single-line ticket number + status pill */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
            <span
              style={{
                display: "grid",
                placeItems: "center",
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "#eef7f3",
                border: "1px solid #c6e2d5",
                color: "#087d70",
                flexShrink: 0,
              }}
            >
              {icon ?? <SupportAgentOutlinedIcon sx={{ fontSize: 19 }} />}
            </span>
            <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
              <OpsText kind="secondary" component="span" sx={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: "#64746d", whiteSpace: "nowrap" }}>
                {labels.supportRequest}
              </OpsText>
              <OpsText kind="body" component="strong" sx={{ fontSize: "14px", fontWeight: 700, color: "#173e2c", lineHeight: 1.2 }}>
                {data.ticketNumber}
              </OpsText>
            </div>
          </div>
          <Pill tone={getStatusTone(status)} dot>{status}</Pill>
        </div>

        {/* Summary */}
        <OpsText
          kind="heading"
          component="h3"
          sx={{
            margin: 0,
            fontSize: "15px",
            fontWeight: 700,
            lineHeight: 1.4,
            color: "#173e2c",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            minHeight: 42,
          }}
        >
          {data.summary}
        </OpsText>

        {/* Chips row */}
        {(data.category || data.priority) && (
          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6 }}>
            {data.category && (
              <span
                style={{
                  padding: "3px 9px",
                  borderRadius: 999,
                  background: "#f2f5f3",
                  border: "1px solid #dde7e1",
                  color: "#43584f",
                  fontSize: 11.5,
                  fontWeight: 600,
                }}
              >
                {data.category}
              </span>
            )}
            {data.priority && (
              <Pill tone={priorityTone}>{interpolate(labels.priorityTemplate, { priority: data.priority })}</Pill>
            )}
          </div>
        )}

        {/* Structured metadata grid (flat icon + text, counts only) */}
        {hasMetaGrid && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: "7px 12px",
              paddingTop: 10,
              borderTop: "1px solid #eef3ef",
              fontSize: 12,
              color: "#4f635b",
            }}
          >
            {data.platform && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                <DevicesOutlinedIcon sx={{ fontSize: 14.5, color: "#087d70", flexShrink: 0 }} />
                <span>{data.platform}</span>
              </span>
            )}
            {data.timeZone && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                <PublicOutlinedIcon sx={{ fontSize: 14.5, color: "#6f8279", flexShrink: 0 }} />
                <span>{data.timeZone}</span>
              </span>
            )}
            {slaDueDisplay && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, gridColumn: "1 / -1", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                <ScheduleOutlinedIcon sx={{ fontSize: 14.5, color: "#b54708", flexShrink: 0 }} />
                <span><strong style={{ fontWeight: 600, color: "#344b43" }}>{labels.slaDueLabel}:</strong> {slaDueDisplay}</span>
              </span>
            )}
            {(data.commentCount != null || data.attachmentCount != null) && (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 14, gridColumn: "1 / -1", paddingTop: 2 }}>
                {data.commentCount != null && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontWeight: 600, color: "#4f635b" }}>
                    <ForumOutlinedIcon sx={{ fontSize: 14.5, color: "#087d70" }} />
                    {data.commentCount} {data.commentCount === 1 ? "comment" : "comments"}
                  </span>
                )}
                {data.attachmentCount != null && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontWeight: 600, color: "#4f635b" }}>
                    <AttachFileOutlinedIcon sx={{ fontSize: 14.5, color: "#6f8279" }} />
                    {data.attachmentCount} {data.attachmentCount === 1 ? "attachment" : "attachments"}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer: requester + assignee/timestamp */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 12,
          paddingTop: 12,
          borderTop: "1px solid #e5ece9",
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
          {data.requester && <Avatar name={data.requester.name} src={data.requester.avatarUrl} size="small" />}
          <div style={{ display: "flex", flexDirection: "column", minWidth: 0, gap: 1 }}>
            <span style={{ color: "#173e2c", fontSize: 12.5, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {data.requester?.name ?? labels.fallbackRequester}
            </span>
            {requesterEmail && (
              <AppLink
                href={`mailto:${requesterEmail}`}
                aria-label={interpolate(labels.emailAriaTemplate, { value: requesterEmail })}
                onClick={(event) => event.stopPropagation()}
                style={{ color: "#087d70", fontSize: 11.5, textDecoration: "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
              >
                {requesterEmail}
              </AppLink>
            )}
            {phoneDisplay?.display && requesterPhone && (
              <AppLink
                href={`tel:${requesterPhone.replace(/[^+\d]/gu, "")}`}
                aria-label={interpolate(labels.callAriaTemplate, { value: phoneDisplay.display })}
                onClick={(event) => event.stopPropagation()}
                style={{ color: "#5f746b", fontSize: 11.5, textDecoration: "none", whiteSpace: "nowrap" }}
              >
                {phoneDisplay.flag ? `${phoneDisplay.flag} ` : ""}{phoneDisplay.display}
              </AppLink>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2, fontSize: 11.5, color: "#5f746b", flexShrink: 0 }}>
          <span style={{ fontWeight: 600, color: "#2c463d" }}>
            {data.assignee ? interpolate(labels.assignedToTemplate, { assignee: data.assignee }) : labels.unassigned}
          </span>
          <span>
            {formatOpsDateTime(data.createdAt, data.locale, data.timeZone, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
          </span>
        </div>
      </div>
    </CardFrame>
  );
}
