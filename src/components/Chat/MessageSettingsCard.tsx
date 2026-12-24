import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import { GridChip, type GridChipTone } from "../Grid/GridChip";
import {
  normalizeMessageChannels,
  normalizeMessageDateTime,
  type MessageDateTimeInput,
} from "./AddEditMessage";

export interface MessageSettingsData {
  channel?: string | string[] | null;
  priority?: string | null;
  status?: string | null;
  scheduledAt?: MessageDateTimeInput;
  timezone?: string | null;
}

export interface MessageSettingsCardProps {
  /** Message settings record mirroring AddEditMessage's "Message details" card. */
  data: MessageSettingsData;
  /** Optional card heading shown when not rendered in bare/cell mode. */
  title?: string;
  /** Optional card subtitle shown when not rendered in bare/cell mode. */
  subtitle?: string;
  /** Strips outer card border/background when embedded inside a DataGrid cell. */
  bare?: boolean;
  /** Optional custom class name. */
  className?: string;
}

function priorityTone(priority: unknown): GridChipTone {
  const normalized = String(priority ?? "").toLowerCase();
  if (normalized === "urgent") return "rose";
  if (normalized === "high") return "amber";
  if (normalized === "low") return "slate";
  return "teal";
}

function statusTone(status: unknown): GridChipTone {
  const normalized = String(status ?? "").toLowerCase();
  if (/sent|delivered|complete/.test(normalized)) return "green";
  if (/fail|error/.test(normalized)) return "rose";
  if (/scheduled|pending|queued/.test(normalized)) return "amber";
  return "slate";
}

function formatScheduledAt(value: unknown, timezone?: unknown): string {
  const normalized = normalizeMessageDateTime(
    value as MessageDateTimeInput,
    typeof timezone === "string" ? timezone : undefined,
  );
  if (!normalized.dateTime) return "";
  try {
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timezone ? String(timezone) : normalized.timezone,
    }).format(normalized.dateTime);
  } catch {
    return normalized.dateTime.toLocaleString("en-US");
  }
}

/**
 * Standalone prop-driven display for message settings (status, priority,
 * channels, send schedule, and timezone). Reused directly inside MessagesGrid.
 */
export function MessageSettingsCard({
  data,
  title = "Message settings",
  subtitle,
  bare = false,
  className,
}: Readonly<MessageSettingsCardProps>): JSX.Element {
  const channels = normalizeMessageChannels(data.channel);
  const channelsText = channels.length > 0 ? channels.join(", ") : "In-app";
  const priority = data.priority ? String(data.priority) : "Normal";
  const status = data.status ? String(data.status) : "Draft";
  const scheduledText = formatScheduledAt(data.scheduledAt, data.timezone);
  const timezoneText = typeof data.timezone === "string" && data.timezone.trim() ? data.timezone.trim() : "";

  const content = (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 6,
        width: "100%",
        minWidth: 0,
        lineHeight: 1.35,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", flexWrap: "nowrap", gap: 6, lineHeight: 1.2 }}>
        <GridChip label={status} tone={statusTone(status)} size="small" />
        <GridChip label={priority} tone={priorityTone(priority)} size="small" />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 3, color: "#4f635b", fontSize: 12, lineHeight: 1.35 }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          <ForumOutlinedIcon sx={{ fontSize: 14, color: "#087d70", flexShrink: 0 }} />
          <span>{channelsText}</span>
        </span>
        {scheduledText && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              whiteSpace: "nowrap",
              color: "#5c7067",
              fontSize: 11.5,
            }}
          >
            <ScheduleOutlinedIcon sx={{ fontSize: 13.5, color: "#6f8279", flexShrink: 0 }} />
            <span>{scheduledText}</span>
          </span>
        )}
        {timezoneText && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              whiteSpace: "nowrap",
              color: "#6f8279",
              fontSize: 11.5,
            }}
          >
            <PublicOutlinedIcon sx={{ fontSize: 13.5, color: "#6f8279", flexShrink: 0 }} />
            <span>{timezoneText}</span>
          </span>
        )}
      </div>
    </div>
  );

  if (bare) {
    return (
      <div className={className} style={{ width: "100%", minWidth: 0, padding: "12px 0" }}>
        {content}
      </div>
    );
  }

  return (
    <section
      className={className}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        width: "100%",
        padding: "16px 18px",
        background: "#fff",
        border: "1px solid #d9e6df",
        borderRadius: 14,
        boxSizing: "border-box",
      }}
    >
      <header style={{ display: "flex", flexDirection: "column", gap: 2, borderBottom: "1px solid #e8efe9", paddingBottom: 10 }}>
        <strong style={{ color: "#173e2c", fontSize: 14.5, fontWeight: 700, lineHeight: 1.3 }}>
          {title}
        </strong>
        {subtitle ? (
          <span style={{ color: "#62756c", fontSize: 12.5, lineHeight: 1.35 }}>
            {subtitle}
          </span>
        ) : null}
      </header>
      {content}
    </section>
  );
}

export default MessageSettingsCard;
