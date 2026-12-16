import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import { GridUserDetailsCell } from "./GridUserDetailsCell";
import { GridDataCell } from "./GridCells";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/grid.module.scss";

export interface GridAuditCellProps {
  /** User or system actor associated with the audited change. */
  actor?: GridAuditActor | string | null;
  /** Raw timestamp formatted with the selected locale and time zone. */
  timestamp?: string | number | Date | null;
  /** Optional preformatted timestamp, useful when preserving a host grid's exact date format. */
  formattedTimestamp?: string | null;
  locale?: string;
  timeZone?: string;
  emptyText?: string;
  className?: string;
  testId?: string;
  /** Shows the actor's avatar initials or photo when rendered as a card or when enabled. */
  showAvatar?: boolean;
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
    avatarUrl: actorRecord.avatarUrl ?? actorRecord.profilePicture ?? actorRecord.profilePictureUrl ?? actorRecord.photoUrl ?? actorRecord.imageUrl,
    profilePicture: actorRecord.profilePicture,
  };
}

/** Actor and timestamp summary for audit columns or standalone cards. */
export function GridAuditCell({
  actor,
  timestamp,
  formattedTimestamp,
  locale = "en-US",
  timeZone = "UTC",
  emptyText,
  className,
  testId = "grid-audit-cell",
  showAvatar: showAvatarProp,
  card,
  withCard,
  asCard,
}: Readonly<GridAuditCellProps>): JSX.Element {
  const isCard = Boolean(card ?? withCard ?? asCard);
  const resolvedEmptyText = emptyText ?? "";
  const showAvatar = showAvatarProp ?? (isCard ? true : false);
  const resolvedActor = normalizeActor(actor);
  const hasTimestamp = timestamp != null && String(timestamp).trim() !== "";

  return (
    <div
      className={`${styles.gridAuditCell} ${isCard ? styles.gridAuditCellCard : ""} ${className ?? ""}`.trim()}
      data-test-id={testId}
    >
      <GridUserDetailsCell
        value={resolvedActor}
        showAvatar={showAvatar}
        showPhone={false}
        showAddress={false}
        showEmptyFields
        emptyText={resolvedEmptyText}
        testId={`${testId}-actor`}
      />
      <span className={styles.gridAuditTimestamp} data-test-id={`${testId}-timestamp`}>
        <AccessTimeOutlinedIcon aria-hidden="true" className={styles.gridValueIcon} />
        {formattedTimestamp != null ? (
          <OpsText kind="inherit" component="span">{formattedTimestamp || resolvedEmptyText}</OpsText>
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
            emptyText={resolvedEmptyText}
            testId={`${testId}-datetime`}
          />
        ) : (
          <OpsText kind="secondary" component="span">{resolvedEmptyText}</OpsText>
        )}
      </span>
    </div>
  );
}

export default GridAuditCell;
