import { useMemo, useState, type CSSProperties } from "react";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import { GridChip, type GridChipTone } from "../Grid/GridChip";
import { GridDataCell } from "../Grid/GridCells";
import { SearchInput } from "../Primitives/inputs";
import { OpsText } from "../Primitives/typography";
import miscStyles from "../../styles/miscellaneous.module.scss";

export interface SentSmsCardData {
  id?: string | number;
  recipient?: string | null;
  countryCode?: string | null;
  content?: string | null;
  sentAt?: string | Date | null;
  status?: string | null;
}

export interface SentSmsCardProps {
  /** Single SMS record. */
  data?: SentSmsCardData;
  /** Multiple SMS records (renders with search toolbar and Show more pagination when `searchable` is true). */
  items?: readonly SentSmsCardData[];
  searchable?: boolean;
  searchPlaceholder?: string;
  pageSize?: number;
  formatDate?: (date: string | Date) => string;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

const defaultFormatDate = (date: string | Date): string => {
  const parsed = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(parsed.getTime())) return String(date);
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const getStatusTone = (status?: string | null): GridChipTone => {
  const norm = (status ?? "").toLowerCase();
  if (norm.includes("read") || norm.includes("repl")) return "blue";
  if (norm.includes("fail") || norm.includes("undeliv")) return "rose";
  if (norm.includes("queue") || norm.includes("pend")) return "amber";
  return "teal";
};

function SentSmsCardItem({
  data,
  formatDate = defaultFormatDate,
  className,
  style,
  testId = "sent-sms-card",
}: Readonly<{
  data: SentSmsCardData;
  formatDate?: (date: string | Date) => string;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}>): JSX.Element {
  const statusLabel = data.status?.trim() || "Sent";
  const sentAtText = data.sentAt ? formatDate(data.sentAt) : "";

  return (
    <article
      className={className}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        padding: 18,
        borderRadius: 14,
        border: "1px solid #dce9df",
        background: "#fff",
        boxSizing: "border-box",
        minWidth: 0,
        width: "100%",
        ...style,
      }}
      data-testid={testId}
      data-test-id={testId}
    >
      {/* Header */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          paddingBottom: 12,
          borderBottom: "1px solid #e6eee8",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <span
            aria-hidden="true"
            style={{
              display: "grid",
              placeItems: "center",
              width: 34,
              height: 34,
              borderRadius: 10,
              background: "#eaf5ef",
              color: "#087d70",
              flexShrink: 0,
            }}
          >
            <ChatBubbleOutlineOutlinedIcon sx={{ fontSize: 18 }} />
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <OpsText kind="heading" component="span" sx={{ fontSize: 14, fontWeight: 700, color: "#173e2c" }}>
                SMS sent
              </OpsText>
              <GridChip size="small" label={statusLabel} tone={getStatusTone(statusLabel)} variant="soft" />
            </div>
            {data.recipient && (
              <div style={{ marginTop: 2 }}>
                <GridDataCell
                  type="phone"
                  value={data.recipient}
                  countryCode={data.countryCode || undefined}
                  showIcon={false}
                  showFlag
                  wrap
                  ariaLabel={`Call or text ${data.recipient}`}
                  title={data.recipient}
                  testId={`${testId}-recipient`}
                />
              </div>
            )}
          </div>
        </div>

        {sentAtText && (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: 12,
              color: "#647b6c",
              fontWeight: 500,
              whiteSpace: "nowrap",
            }}
          >
            <ScheduleOutlinedIcon sx={{ fontSize: 14 }} />
            {sentAtText}
          </span>
        )}
      </header>

      {/* SMS Bubble */}
      <div
        style={{
          padding: "12px 16px",
          borderRadius: "14px 14px 14px 4px",
          background: "#eaf5ef",
          border: "1px solid #cce3d6",
          color: "#173e2c",
          fontSize: 13.5,
          lineHeight: 1.5,
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
          maxWidth: "92%",
        }}
      >
        {data.content || "No message content."}
      </div>
    </article>
  );
}

/** Clean OpsCards-themed sent SMS card supporting single `data` or searchable, paginated `items`. */
export function SentSmsCard({
  data,
  items,
  searchable = true,
  searchPlaceholder = "Search phone number or SMS message...",
  pageSize = 8,
  formatDate = defaultFormatDate,
  className,
  style,
  testId = "sent-sms-card",
}: Readonly<SentSmsCardProps>): JSX.Element {
  const [searchTerm, setSearchTerm] = useState("");
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const filteredItems = useMemo(() => {
    if (!items) return [];
    const q = searchTerm.trim().toLocaleLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      [item.recipient, item.content, item.status]
        .some((val) => val?.toLocaleLowerCase().includes(q)),
    );
  }, [items, searchTerm]);

  if (items) {
    const isSearching = searchTerm.trim().length > 0;
    const visibleItems = filteredItems.slice(0, isSearching ? pageSize : visibleCount);

    return (
      <section
        className={`${miscStyles.resourceList} ${className ?? ""}`.trim()}
        style={style}
        data-testid={testId}
        data-test-id={testId}
      >
        {searchable && (
          <div className={miscStyles.resourceListToolbar} role="search">
            <SearchInput
              value={searchTerm}
              onChange={(value) => {
                setSearchTerm(value);
                setVisibleCount(pageSize);
              }}
              onClear={() => {
                setSearchTerm("");
                setVisibleCount(pageSize);
              }}
              placeholder={searchPlaceholder}
              inputAriaLabel="Search sent SMS messages"
              minCharacters={0}
              testId={`${testId}-search`}
              className={miscStyles.resourceListSearch}
            />
            <span className={miscStyles.resourceListCount} aria-live="polite">
              {visibleItems.length.toLocaleString()} of {filteredItems.length.toLocaleString()}
            </span>
          </div>
        )}

        {items.length === 0 ? (
          <p className={miscStyles.resourceListEmpty}>No outreach SMS messages sent yet.</p>
        ) : filteredItems.length === 0 ? (
          <p className={miscStyles.resourceListEmpty} role="status">No SMS messages match your search.</p>
        ) : (
          <div
            className={miscStyles.resourceListItems}
            style={{ gridTemplateColumns: "1fr", gap: 14 }}
            role="list"
            aria-label="Sent SMS messages"
          >
            {visibleItems.map((item, index) => (
              <div key={`${item.id ?? index}-${index}`} role="listitem" style={{ minWidth: 0 }}>
                <SentSmsCardItem
                  data={item}
                  formatDate={formatDate}
                  testId={`${testId}-${index}`}
                />
              </div>
            ))}
          </div>
        )}

        {!isSearching && visibleItems.length < filteredItems.length && (
          <button
            type="button"
            className={miscStyles.resourceListShowMore}
            onClick={() => setVisibleCount((current) => Math.min(current + pageSize, filteredItems.length))}
            data-testid={`${testId}-show-more`}
          >
            Show more
          </button>
        )}
      </section>
    );
  }

  return (
    <SentSmsCardItem
      data={data ?? {}}
      formatDate={formatDate}
      className={className}
      style={style}
      testId={testId}
    />
  );
}

export default SentSmsCard;
