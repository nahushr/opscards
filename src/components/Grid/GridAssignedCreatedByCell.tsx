import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import { GridDataCell } from "./GridCells";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/grid.module.scss";

export interface GridAuditPersonData {
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  loginName?: string | null;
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

/** Assigned-person and audit details for a grid cell, without a card wrapper. */
export function GridAssignedCreatedByCell({
  data,
  value,
  labels,
  assignedTitle,
  createdTitle,
  showEmptyFields = true,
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
  const createdName = personName(pair?.createdBy);
  const createdEmail = readText(created, ["email", "emailAddress", "loginName"]);
  const createdAt = created?.createdAt;
  const hasAssigned = Boolean(assignedName || assignedEmail || showEmptyFields);
  const hasCreated = Boolean(createdName || createdEmail || createdAt || showEmptyFields);

  if (!hasAssigned && !hasCreated) return <span className={className} data-test-id={testId} />;

  return (
    <div className={`${styles.gridAssignedCreatedByCell} ${className ?? ""}`.trim()} data-test-id={testId}>
      {hasAssigned && (
        <section className={styles.gridAssignedCreatedByPerson}>
          {resolvedAssignedTitle && <OpsText kind="overline" component="span">{resolvedAssignedTitle}</OpsText>}
          <span className={styles.gridAssignedCreatedByName}><PersonOutlineOutlinedIcon aria-hidden="true" /><OpsText kind="subheader" component="span">{assignedName || emptyName}</OpsText></span>
          {assignedEmail ? <GridDataCell type="email" value={assignedEmail} wrap testId={`${testId}-assigned-email`} /> : showEmptyFields && emptyEmail ? <OpsText kind="secondary" component="span">{emptyEmail}</OpsText> : null}
        </section>
      )}
      {hasCreated && (
        <section className={`${styles.gridAssignedCreatedByPerson} ${styles.gridAssignedCreatedByCreated}`}>
          {resolvedCreatedTitle && <OpsText kind="overline" component="span">{resolvedCreatedTitle}</OpsText>}
          <span className={styles.gridAssignedCreatedByName}><PersonOutlineOutlinedIcon aria-hidden="true" /><OpsText kind="subheader" component="span">{createdName || emptyName}</OpsText></span>
          {createdEmail ? <GridDataCell type="email" value={createdEmail} wrap testId={`${testId}-created-email`} /> : showEmptyFields && emptyEmail ? <OpsText kind="secondary" component="span">{emptyEmail}</OpsText> : null}
          {Boolean(createdAt) ? <span className={styles.gridAssignedCreatedByTimestamp}><CalendarMonthOutlinedIcon aria-hidden="true" /><GridDataCell type="datetime" value={createdAt} testId={`${testId}-created-at`} /></span> : null}
        </section>
      )}
    </div>
  );
}

export default GridAssignedCreatedByCell;
