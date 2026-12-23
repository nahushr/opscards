import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import { GridDataCell } from "./GridCells";
import { OpsText } from "../Primitives/typography";
import { AppAvatar } from "../Primitives";
import styles from "../../styles/grid.module.scss";

export interface GridAuditPersonData {
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  loginName?: string | null;
  phone?: string | number | Record<string, unknown> | null;
  phoneNumber?: string | number | null;
  mobile?: string | number | null;
  phoneCountryCode?: string | null;
  countryCode?: string | null;
  avatarUrl?: string | null;
  profilePicture?: string | null;
  profilePictureUrl?: string | null;
  photoUrl?: string | null;
  imageUrl?: string | null;
  avatar?: string | null;
  image?: string | null;
  avatarAlt?: string | null;
  createdAt?: string | Date | null;
}

export interface GridAssignedCreatedByCellData {
  assignedTo?: GridAuditPersonData | string | null;
  createdBy?: GridAuditPersonData | string | null;
}

export interface GridAssignedCreatedByCellLabels {
  assignedTitle?: string;
  createdTitle?: string;
  emptyName?: string;
  emptyEmail?: string;
}

export interface GridAssignedCreatedByCellProps {
  data?: GridAssignedCreatedByCellData | null;
  value?: unknown;
  labels?: GridAssignedCreatedByCellLabels;
  assignedTitle?: string;
  createdTitle?: string;
  showEmptyFields?: boolean;
  showAvatar?: boolean;
  /** Render the assigned person's phone as a linked phone cell with its country flag. */
  showAssignedPhone?: boolean;
  avatarSize?: number;
  className?: string;
  testId?: string;
}

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;

const readText = (record: Record<string, unknown> | undefined, keys: readonly string[]): string => {
  for (const key of keys) {
    const value = record?.[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
};

const personName = (person: unknown): string => {
  if (typeof person === "string") return person.trim();
  const record = asRecord(person);
  return readText(record, ["name", "fullName", "displayName"]) ||
    [readText(record, ["firstName"]), readText(record, ["lastName"])].filter(Boolean).join(" ");
};

const personAvatar = (person: unknown): string | undefined => {
  const record = asRecord(person);
  return readText(record, [
    "avatarUrl",
    "avatarURL",
    "profilePicture",
    "profilePictureUrl",
    "photoUrl",
    "photoURL",
    "imageUrl",
    "imageURL",
    "avatar",
    "image",
  ]) || undefined;
};

const initials = (name?: string): string => {
  if (!name) return "";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

const AVATAR_PALETTES = [
  { bg: "#e8f5f1", color: "#087d70", border: "#a7f3d0" }, // OpsCards Emerald
  { bg: "#e0f2fe", color: "#0369a1", border: "#bae6fd" }, // Sky
  { bg: "#ede9fe", color: "#6d28d9", border: "#ddd6fe" }, // Violet
  { bg: "#ffedd5", color: "#c2410c", border: "#fed7aa" }, // Orange
  { bg: "#fce7f3", color: "#be185d", border: "#fbcfe8" }, // Pink
  { bg: "#dcfce7", color: "#15803d", border: "#bbf7d0" }, // Green
  { bg: "#e0e7ff", color: "#4338ca", border: "#c7d2fe" }, // Indigo
  { bg: "#fef3c7", color: "#b45309", border: "#fde68a" }, // Amber
  { bg: "#ccfbf1", color: "#0f766e", border: "#99f6e4" }, // Teal
  { bg: "#f1f5f9", color: "#334155", border: "#cbd5e1" }, // Slate
];

const getAvatarPalette = (text?: string) => {
  if (!text) return AVATAR_PALETTES[0];
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
};

/** Assigned-person and audit details for a grid cell, with avatar beside the name. */
export function GridAssignedCreatedByCell({
  data,
  value,
  labels,
  assignedTitle,
  createdTitle,
  showEmptyFields = true,
  showAvatar = true,
  showAssignedPhone = false,
  avatarSize = 22,
  className,
  testId = "grid-assigned-created-by-cell",
}: Readonly<GridAssignedCreatedByCellProps>): JSX.Element {
  const resolvedAssignedTitle = assignedTitle ?? labels?.assignedTitle;
  const resolvedCreatedTitle = createdTitle ?? labels?.createdTitle;
  const emptyName = labels?.emptyName ?? "";
  const emptyEmail = labels?.emptyEmail ?? "";
  const pair = data ?? asRecord(value) as GridAssignedCreatedByCellData | undefined;
  const assigned = asRecord(pair?.assignedTo);
  const created = asRecord(pair?.createdBy);
  const assignedName = personName(pair?.assignedTo);
  const assignedEmail = readText(assigned, ["email", "emailAddress", "loginName"]);
  const assignedPhone = assigned?.phone ?? assigned?.phoneNumber ?? assigned?.mobile;
  const assignedPhoneCountryCode = readText(assigned, ["phoneCountryCode", "countryCode"]);
  const assignedAvatarUrl = personAvatar(pair?.assignedTo);
  const createdName = personName(pair?.createdBy);
  const createdEmail = readText(created, ["email", "emailAddress", "loginName"]);
  const createdAvatarUrl = personAvatar(pair?.createdBy);
  const createdAt = created?.createdAt;
  const hasAssigned = Boolean(assignedName || assignedEmail || (showEmptyFields && pair && "assignedTo" in pair && pair.assignedTo !== undefined));
  const hasCreated = Boolean(createdName || createdEmail || createdAt || (showEmptyFields && pair && "createdBy" in pair && pair.createdBy !== undefined));

  if (!hasAssigned && !hasCreated) return <span className={className} data-test-id={testId} />;

  const isSingle = !hasAssigned || !hasCreated;

  const assignedPalette = getAvatarPalette(assignedName || assignedEmail);
  const createdPalette = getAvatarPalette(createdName || createdEmail);

  return (
    <div
      className={`${styles.gridAssignedCreatedByCell} ${isSingle ? styles.gridAssignedCreatedBySingle : ""} ${className ?? ""}`.trim()}
      data-test-id={testId}
    >
      {hasAssigned && (
        <section className={styles.gridAssignedCreatedByPerson}>
          {resolvedAssignedTitle && <OpsText kind="overline" component="span">{resolvedAssignedTitle}</OpsText>}
          <span className={styles.gridAssignedCreatedByName}>
            {showAvatar ? (
              <AppAvatar
                src={assignedAvatarUrl || undefined}
                alt={assignedName || emptyName}
                className={styles.gridAssignedCreatedByAvatar}
                aria-hidden="true"
                sx={{
                  width: avatarSize,
                  height: avatarSize,
                  minWidth: avatarSize,
                  fontSize: avatarSize <= 22 ? "0.68rem" : "0.75rem",
                  fontWeight: 700,
                  bgcolor: assignedAvatarUrl ? undefined : assignedPalette.bg,
                  color: assignedAvatarUrl ? undefined : assignedPalette.color,
                  border: `1px solid ${assignedPalette.border}`,
                  flexShrink: 0,
                }}
              >
                {initials(assignedName) || <PersonOutlineOutlinedIcon sx={{ fontSize: avatarSize - 8 }} aria-hidden="true" />}
              </AppAvatar>
            ) : (
              <PersonOutlineOutlinedIcon aria-hidden="true" />
            )}
            <OpsText kind="subheader" component="span">{assignedName || emptyName}</OpsText>
          </span>
          {assignedEmail ? <GridDataCell type="email" value={assignedEmail} wrap={false} testId={`${testId}-assigned-email`} /> : showEmptyFields && emptyEmail ? <OpsText kind="secondary" component="span">{emptyEmail}</OpsText> : null}
          {showAssignedPhone && assignedPhone != null && (typeof assignedPhone === "object" || String(assignedPhone).trim() !== "") && (
            <GridDataCell
              type="phone"
              value={assignedPhone}
              countryCode={assignedPhoneCountryCode || undefined}
              showFlag
              wrap={false}
              testId={`${testId}-assigned-phone`}
            />
          )}
        </section>
      )}
      {hasCreated && (
        <section className={`${styles.gridAssignedCreatedByPerson} ${hasAssigned ? styles.gridAssignedCreatedByCreated : ""}`}>
          {resolvedCreatedTitle && <OpsText kind="overline" component="span">{resolvedCreatedTitle}</OpsText>}
          <span className={styles.gridAssignedCreatedByName}>
            {showAvatar ? (
              <AppAvatar
                src={createdAvatarUrl || undefined}
                alt={createdName || emptyName}
                className={styles.gridAssignedCreatedByAvatar}
                aria-hidden="true"
                sx={{
                  width: avatarSize,
                  height: avatarSize,
                  minWidth: avatarSize,
                  fontSize: avatarSize <= 22 ? "0.68rem" : "0.75rem",
                  fontWeight: 700,
                  bgcolor: createdAvatarUrl ? undefined : createdPalette.bg,
                  color: createdAvatarUrl ? undefined : createdPalette.color,
                  border: `1px solid ${createdPalette.border}`,
                  flexShrink: 0,
                }}
              >
                {initials(createdName) || <PersonOutlineOutlinedIcon sx={{ fontSize: avatarSize - 8 }} aria-hidden="true" />}
              </AppAvatar>
            ) : (
              <PersonOutlineOutlinedIcon aria-hidden="true" />
            )}
            <OpsText kind="subheader" component="span">{createdName || emptyName}</OpsText>
          </span>
          {createdEmail ? <GridDataCell type="email" value={createdEmail} wrap={false} testId={`${testId}-created-email`} /> : showEmptyFields && emptyEmail ? <OpsText kind="secondary" component="span">{emptyEmail}</OpsText> : null}
          {Boolean(createdAt) ? <span className={styles.gridAssignedCreatedByTimestamp}><CalendarMonthOutlinedIcon aria-hidden="true" /><GridDataCell type="datetime" value={createdAt} testId={`${testId}-created-at`} /></span> : null}
        </section>
      )}
    </div>
  );
}

export default GridAssignedCreatedByCell;
