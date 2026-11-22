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
  labels: AuditTrailCardLabels;
  className?: string;
  testId?: string;
}

/** Shared created/modified identity and timestamp card for read-only detail views. */
export function AuditTrailCard({
  createdBy,
  createdAt,
  modifiedBy,
  modifiedAt,
  labels,
  className,
  testId = "audit-trail-card",
}: Readonly<AuditTrailCardProps>): JSX.Element {
  const entries = [
    { key: "created", label: labels.createdBy, actor: createdBy, timestamp: createdAt },
    { key: "modified", label: labels.modifiedBy, actor: modifiedBy, timestamp: modifiedAt },
  ] as const;

  return (
    <section className={`${styles.auditTrailCard} ${className ?? ""}`.trim()} data-test-id={testId}>
      <header className={styles.auditTrailHeader}>
        <OpsText kind="heading" component="h3"><HistoryOutlinedIcon aria-hidden="true" /> {labels.title}</OpsText>
      </header>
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
    </section>
  );
}

export default AuditTrailCard;
