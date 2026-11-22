import type { ReactNode } from "react";
import { OpsText } from "./typography";
import styles from "../../styles/entityDetailsView.module.scss";

export interface EntityDetailsField { label: string; value: ReactNode }
export interface EntityDetailsSection { title: string; description?: string; fields?: readonly EntityDetailsField[]; content?: ReactNode }
export interface EntityDetailsViewProps { title: string; description?: string; sections: readonly EntityDetailsSection[]; className?: string }

/** A caller-defined set of read-only detail cards. */
export function EntityDetailsView({ title, description, sections, className }: EntityDetailsViewProps) {
  return <div className={[styles.root, className].filter(Boolean).join(" ")}>
    <header><OpsText kind="heading">{title}</OpsText>{description && <p>{description}</p>}</header>
    {sections.map((section, index) => <section className={styles.card} key={`${section.title}-${index}`}>
      <h3>{section.title}</h3>{section.description && <p>{section.description}</p>}
      {section.fields?.length ? <dl>{section.fields.map((field, fieldIndex) => <div key={`${field.label}-${fieldIndex}`}><dt>{field.label}</dt><dd>{field.value}</dd></div>)}</dl> : null}
      {section.content}
    </section>)}
  </div>;
}
