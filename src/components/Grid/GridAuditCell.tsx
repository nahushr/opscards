import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import { GridUserDetailsCell } from "./GridUserDetailsCell";
import { GridDataCell } from "./GridCells";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/grid.module.scss";

export interface GridAuditCellItem {
  actor?: GridAuditActor | string | null;
  timestamp?: string | number | Date | null;
  formattedTimestamp?: string | null;
  locale?: string;
  timeZone?: string;
  showAvatar?: boolean;
  showPhone?: boolean;
}

export interface GridAuditCellProps {
  /** User or system actor associated with the audited change. */
  actor?: GridAuditActor | string | null;
  /** Raw timestamp formatted with the selected locale and time zone. */
  timestamp?: string | number | Date | null;
  /** Optional preformatted timestamp, useful when preserving a host grid's exact date format. */
  formattedTimestamp?: string | null;
  /** Optional array of audit entries to render multiple rows stacked cleanly. */
  items?: readonly GridAuditCellItem[];
  locale?: string;
  timeZone?: string;
  emptyText?: string;
  className?: string;
  testId?: string;
  /** Shows the actor's avatar initials or photo when rendered as a card or when enabled. */
  showAvatar?: boolean;
  /** Shows the actor's phone number below email when available (defaults to true when phone data is present). */
  showPhone?: boolean;
  /**
   * Whether to render the audit details inside a standalone OpsCards card surface
   * with borders, padding, and subtle elevation.
   * Default: false (for table/grid cell usage).
   */
  card?: boolean;
  withCard?: boolean;
  asCard?: boolean;
}

export interface GridAuditActor {
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  emailAddress?: string | null;
  loginName?: string | null;
  phone?: string | number | null;
  phoneNumber?: string | number | null;
  mobile?: string | number | null;
  countryCode?: string | null;
  avatarUrl?: string | null;
  profilePicture?: string | null;
  profilePictureUrl?: string | null;
  photoUrl?: string | null;
  imageUrl?: string | null;
}

function normalizeActor(actor?: GridAuditCellProps["actor"]): Record<string, unknown> | undefined {
  if (typeof actor === "string") {
    const value = actor.trim();
    if (!value) return undefined;
    return value.includes("@") ? { email: value } : { name: value };
  }
  if (!actor) return undefined;
  const actorRecord = actor as Record<string, unknown>;
  return {
    name: actor.name,
    firstName: actor.firstName,
    lastName: actor.lastName,
    email: actor.email,
    emailAddress: actor.emailAddress,
    loginName: actor.loginName,
    phone: actor.phone,
    phoneNumber: actor.phoneNumber,
    mobile: actor.mobile,
    countryCode: actor.countryCode,
    avatarUrl: actorRecord.avatarUrl ?? actorRecord.profilePicture ?? actorRecord.profilePictureUrl ?? actorRecord.photoUrl ?? actorRecord.imageUrl,
    profilePicture: actorRecord.profilePicture,
  };
}

function hasActorPhone(actor?: Record<string, unknown>): boolean {
  if (!actor) return false;
  const value = actor.phone ?? actor.phoneNumber ?? actor.mobile;
  return value != null && String(value).trim() !== "";
}

function GridAuditCellEntry({
  actor,
  timestamp,
  formattedTimestamp,
  locale = "en-US",
  timeZone = "UTC",
  emptyText = "",
  className,
  testId = "grid-audit-cell",
  showAvatar = false,
  showPhone,
  isCard = false,
}: Readonly<{
  actor?: GridAuditActor | string | null;
  timestamp?: string | number | Date | null;
  formattedTimestamp?: string | null;
  locale?: string;
  timeZone?: string;
  emptyText?: string;
  className?: string;
  testId?: string;
  showAvatar?: boolean;
  showPhone?: boolean;
  isCard?: boolean;
}>): JSX.Element {
  const resolvedActor = normalizeActor(actor);
  const resolvedShowPhone = showPhone ?? hasActorPhone(resolvedActor);
  const hasTimestamp = timestamp != null && String(timestamp).trim() !== "";

  return (
    <div
      className={`${styles.gridAuditCell} ${isCard ? styles.gridAuditCellCard : ""} ${className ?? ""}`.trim()}
      data-test-id={testId}
    >
      <GridUserDetailsCell
        value={resolvedActor}
        showAvatar={showAvatar}
        showPhone={resolvedShowPhone}
        showAddress={false}
        showEmptyFields
        emptyText={emptyText}
        testId={`${testId}-actor`}
      />
      <span className={styles.gridAuditTimestamp} data-test-id={`${testId}-timestamp`}>
        <AccessTimeOutlinedIcon aria-hidden="true" className={styles.gridValueIcon} />
        {formattedTimestamp != null ? (
          <OpsText kind="inherit" component="span">{formattedTimestamp || emptyText}</OpsText>
        ) : hasTimestamp ? (
          <GridDataCell
            type="datetime"
            value={timestamp}
            options={{
              locale,
              timeZone,
              showIcon: false,
              formatOptions: {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
                hour12: true,
                timeZoneName: "short",
              },
            }}
            emptyText={emptyText}
            testId={`${testId}-datetime`}
          />
        ) : (
          <OpsText kind="secondary" component="span">{emptyText}</OpsText>
        )}
      </span>
    </div>
  );
}

/** Actor and timestamp summary for audit columns or standalone cards. Supports single entry or array via `items`. */
export function GridAuditCell({
  actor,
  timestamp,
  formattedTimestamp,
  items,
  locale = "en-US",
  timeZone = "UTC",
  emptyText,
  className,
  testId = "grid-audit-cell",
  showAvatar: showAvatarProp,
  showPhone,
  card,
  withCard,
  asCard,
}: Readonly<GridAuditCellProps>): JSX.Element {
  const isCard = Boolean(card ?? withCard ?? asCard);
  const resolvedEmptyText = emptyText ?? "";
  const defaultShowAvatar = showAvatarProp ?? (isCard ? true : false);

  if (items && items.length > 0) {
    return (
      <div
        className={className}
        style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", minWidth: 0 }}
        data-test-id={testId}
      >
        {items.map((item, index) => (
          <GridAuditCellEntry
            key={`${testId}-${index}`}
            actor={item.actor}
            timestamp={item.timestamp}
            formattedTimestamp={item.formattedTimestamp}
            locale={item.locale ?? locale}
            timeZone={item.timeZone ?? timeZone}
            emptyText={resolvedEmptyText}
            testId={`${testId}-${index}`}
            showAvatar={item.showAvatar ?? defaultShowAvatar}
            showPhone={item.showPhone ?? showPhone}
            isCard={isCard}
          />
        ))}
      </div>
    );
  }

  return (
    <GridAuditCellEntry
      actor={actor}
      timestamp={timestamp}
      formattedTimestamp={formattedTimestamp}
      locale={locale}
      timeZone={timeZone}
      emptyText={resolvedEmptyText}
      className={className}
      testId={testId}
      showAvatar={defaultShowAvatar}
      showPhone={showPhone}
      isCard={isCard}
    />
  );
}

export default GridAuditCell;
