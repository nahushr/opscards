import { OpsText } from "../Primitives/typography";
import type { HTMLAttributes, ReactNode } from "react";

export interface OpsCollectionPageProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** Page-level layout surface for searchable or manageable collections. */
export function OpsCollectionPage({ children, className, ...props }: OpsCollectionPageProps) {
  return (
    <div
      {...props}
      className={["ops-collection-page", className].filter(Boolean).join(" ")}
    >
      {children}
    </div>
  );
}

export interface OpsCollectionPageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
}

/** Consistent page title, supporting copy, summary badge, and action area. */
export function OpsCollectionPageHeader({
  eyebrow,
  title,
  description,
  badge,
  actions,
  className,
  ...props
}: OpsCollectionPageHeaderProps) {
  return (
    <header
      {...props}
      className={["ops-collection-heading", className].filter(Boolean).join(" ")}
    >
      <div className="ops-collection-heading__copy">
        {eyebrow != null ? (
          <OpsText kind="body" component="p" className="ops-collection-heading__eyebrow">{eyebrow}</OpsText>
        ) : null}
        <OpsText kind="display" component="h1" className="ops-collection-heading__title">{title}</OpsText>
        {description != null ? (
          <OpsText kind="body" component="p" className="ops-collection-heading__description">{description}</OpsText>
        ) : null}
      </div>
      <div className="ops-collection-heading__tools">
        {badge != null ? <div className="ops-collection-heading__badge">{badge}</div> : null}
        {actions != null ? <div className="ops-collection-heading__actions">{actions}</div> : null}
      </div>
    </header>
  );
}

export interface OpsResourceGridProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Number of resource cards per row, or `auto` to size columns to available width. */
  columns?: 1 | 2 | 3 | 4 | "auto";
}

/** Responsive card layout for reusable resource summaries. */
export function OpsResourceGrid({
  children,
  className,
  columns,
  ...props
}: OpsResourceGridProps) {
  return (
    <div
      {...props}
      className={[
        "ops-resource-grid",
        columns ? `ops-resource-grid--columns-${columns}` : undefined,
        className,
      ].filter(Boolean).join(" ")}
    >
      {children}
    </div>
  );
}

export interface OpsResourceCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  leading?: ReactNode;
  badge?: ReactNode;
  eyebrow?: ReactNode;
  metadata?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  actionsPlacement?: "footer" | "header";
}

/** Reusable card for a named resource with status, metadata, and actions. */
export function OpsResourceCard({
  title,
  leading,
  badge,
  eyebrow,
  metadata,
  description,
  actions,
  actionsPlacement = "footer",
  className,
  ...props
}: OpsResourceCardProps) {
  const headerActions = actions != null && actionsPlacement === "header";

  return (
    <article
      {...props}
      className={["ops-resource-card", className].filter(Boolean).join(" ")}
    >
      <header className="ops-resource-card__header">
        {leading != null ? (
          <OpsText kind="inherit" component="span" className="ops-resource-card__leading" aria-hidden="true">
            {leading}
          </OpsText>
        ) : null}
        <div className="ops-resource-card__identity">
          {eyebrow != null ? <OpsText kind="body" component="p" className="ops-resource-card__eyebrow">{eyebrow}</OpsText> : null}
          <OpsText kind="title" component="h2" className="ops-resource-card__title">{title}</OpsText>
        </div>
        {headerActions ? (
          <div className="ops-resource-card__tools">
            {badge != null ? <div className="ops-resource-card__badge">{badge}</div> : null}
            <div className="ops-resource-card__actions ops-resource-card__actions--inline">
              {actions}
            </div>
          </div>
        ) : badge != null ? (
          <div className="ops-resource-card__badge">{badge}</div>
        ) : null}
      </header>
      {metadata != null ? (
        <div className="ops-resource-card__metadata">{metadata}</div>
      ) : null}
      {description != null ? (
        <div className="ops-resource-card__description">{description}</div>
      ) : null}
      {actions != null && !headerActions ? (
        <footer className="ops-resource-card__actions">{actions}</footer>
      ) : null}
    </article>
  );
}

export interface OpsCollectionStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  kind: "loading" | "empty";
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}

/** Styled loading and empty states that retain the collection's visual language. */
export function OpsCollectionState({
  kind,
  title,
  description,
  icon,
  action,
  className,
  ...props
}: OpsCollectionStateProps) {
  return (
    <section
      {...props}
      className={["ops-collection-state", `ops-collection-state--${kind}`, className]
        .filter(Boolean)
        .join(" ")}
      role={kind === "loading" ? "status" : undefined}
      aria-live={kind === "loading" ? "polite" : undefined}
      aria-busy={kind === "loading"}
    >
      {icon != null ? <OpsText kind="inherit" component="span" className="ops-collection-state__icon">{icon}</OpsText> : null}
      <OpsText kind="title" component="h2" className="ops-collection-state__title">{title}</OpsText>
      {description != null ? (
        <OpsText kind="body" component="p" className="ops-collection-state__description">{description}</OpsText>
      ) : null}
      {action != null ? <div className="ops-collection-state__action">{action}</div> : null}
    </section>
  );
}
