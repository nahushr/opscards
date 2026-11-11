import { OpsText } from "../Primitives/typography";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

export interface OpsContentCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
  headerAction?: ReactNode;
  children?: ReactNode;
  variant?: "default" | "subtle";
  bodyClassName?: string;
  bodyStyle?: CSSProperties;
  /** Keeps the card at least as tall as the visible page content area. */
  fillViewport?: boolean;
}

const joinClasses = (...classes: Array<string | undefined | false>): string =>
  classes.filter(Boolean).join(" ");

/** General visual card shell for feature pages and reusable content sections. */
export function OpsContentCard({
  title,
  description,
  badge,
  headerAction,
  children,
  variant = "default",
  bodyClassName,
  bodyStyle,
  fillViewport = false,
  className,
  ...rootProps
}: OpsContentCardProps) {
  const hasHeader = title != null || description != null || badge != null || headerAction != null;

  return (
    <section
      {...rootProps}
      className={joinClasses(
        "ops-content-card",
        variant === "subtle" && "ops-content-card--subtle",
        fillViewport && "ops-content-card--fill-viewport",
        className,
      )}
    >
      {hasHeader && (
        <header className="ops-content-card__header">
          <div className="ops-content-card__heading">
            {title != null && <OpsText kind="title" component="h2" className="ops-content-card__title">{title}</OpsText>}
            {description != null && <OpsText kind="body" component="p" className="ops-content-card__description">{description}</OpsText>}
          </div>
          {(badge != null || headerAction != null) && (
            <div className="ops-content-card__header-actions">
              {badge}
              {headerAction}
            </div>
          )}
        </header>
      )}
      {children != null && (
        <div
          className={joinClasses("ops-content-card__body", bodyClassName)}
          style={bodyStyle}
        >
          {children}
        </div>
      )}
    </section>
  );
}

export default OpsContentCard;
