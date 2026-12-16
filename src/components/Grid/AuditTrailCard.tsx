import type { ReactNode } from "react";
import type { GridAuditActor } from "./GridAuditCell";
import { ContactDetailsCard, type ContactDetailsCardData } from "./ContactDetailsCard";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/grid.module.scss";

export interface AuditTrailCardLabels {
  title: string;
  createdBy: string;
  modifiedBy: string;
  emptyValue: string;
  timestamp?: string;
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
  timestampIcon?: ReactNode;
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

function contactData(actor?: GridAuditActor | string | null): ContactDetailsCardData {
  if (typeof actor === "string") {
    const value = actor.trim();
    return value.includes("@") ? { email: value } : { name: value };
  }
  if (!actor) return {};
  return {
    name: actor.name ?? [actor.firstName, actor.lastName].filter(Boolean).join(" "),
    email: actor.email ?? actor.emailAddress ?? actor.loginName,
    avatarUrl: actor.avatarUrl ?? actor.profilePictureUrl ?? actor.profilePicture ?? actor.photoUrl ?? actor.imageUrl,
  };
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
  timestampIcon,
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
          <ContactDetailsCard
            key={key}
            data={contactData(actor)}
            title={label}
            timestamp={timestamp}
            showTimestamp
            timestampIcon={timestampIcon}
            locale={labels.locale}
            timeZone={labels.timeZone}
            labels={{ emptyValue: labels.emptyValue, timestamp: labels.timestamp }}
            showAvatar
            showPhone={false}
            showAddress={false}
            testId={`${testId}-${key}`}
          />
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
        <OpsText kind="heading" component="h3">{icon != null && <>{icon} </>}{labels.title}</OpsText>
      </header>
      {entriesList}
    </section>
  );
}

export default AuditTrailCard;
