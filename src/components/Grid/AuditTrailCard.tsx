import type { ReactNode } from "react";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import { GridAuditCell, type GridAuditActor } from "./GridAuditCell";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/grid.module.scss";

export interface AuditTrailCardLabels {
  title: string;
  createdBy: string;
  modifiedBy: string;
  emptyValue: string;
  locale?: string;
  timeZone?: string;
}

export interface AuditTrailCardProps {
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
  additionalEntries?: readonly AuditTrailCardEntry[];
  labels: AuditTrailCardLabels;
  icon?: ReactNode;
  /** When true, omits the outer card chrome and duplicate header because a parent details card already wraps it. */
  embedded?: boolean;
  className?: string;
  testId?: string;
}

export interface AuditTrailCardEntry {
  id: string;
  label: string;
  actor?: GridAuditActor | string | null;
  timestamp?: string | number | Date | null;
}

/** Shared created/modified identity and timestamp card for read-only detail views. */
export function AuditTrailCard({
  createdBy,
  createdAt,
  modifiedBy,
  modifiedAt,
  additionalEntries = [],
  labels,
  icon,
  embedded = false,
  className,
  testId = "audit-trail-card",
}: Readonly<AuditTrailCardProps>): JSX.Element {
  const entries = [
    { key: "created", label: labels.createdBy, actor: createdBy, timestamp: createdAt },
    { key: "modified", label: labels.modifiedBy, actor: modifiedBy, timestamp: modifiedAt },
    ...additionalEntries.map(({ id, ...entry }) => ({ key: id, ...entry })),
  ] as const;

  const entriesList = (
    <div className={styles.auditTrailEntries}>
      {entries.map(({ key, label, actor, timestamp }) => (
        <section className={styles.auditTrailEntry} key={key} aria-label={label}>
          <OpsText kind="overline" component="h4">{label}</OpsText>
          <GridAuditCell
            actor={actor}
            timestamp={timestamp}
            locale={labels.locale}
            timeZone={labels.timeZone}
            emptyText={labels.emptyValue}
            showAvatar
            testId={`${testId}-${key}`}
          />
        </section>
      ))}
    </div>
  );

  if (embedded) {
    return (
      <div className={className} data-test-id={testId}>
        {entriesList}
      </div>
    );
  }

  return (
    <section className={`${styles.auditTrailCard} ${className ?? ""}`.trim()} data-test-id={testId}>
      <header className={styles.auditTrailHeader}>
        <OpsText kind="heading" component="h3">{icon ?? <HistoryOutlinedIcon aria-hidden="true" />} {labels.title}</OpsText>
      </header>
      {entriesList}
    </section>
  );
}

export default AuditTrailCard;
