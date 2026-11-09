import type { HTMLAttributes, ReactNode } from "react";

export interface RichTextCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Card heading shown above the formatted rich-text content. */
  title: ReactNode;
  /** Optional supporting context. */
  description?: ReactNode;
  children: ReactNode;
}

const joinClasses = (...classes: Array<string | undefined | false>): string =>
  classes.filter(Boolean).join(" ");

/** Shared card frame and typography for sanitized, rendered rich-text content. */
export function RichTextCard({
  title,
  description,
  children,
  className,
  ...rootProps
}: RichTextCardProps) {
  return (
    <article {...rootProps} className={joinClasses("ops-rich-text-card", className)}>
      <header className="ops-rich-text-card__header">
        <h3 className="ops-rich-text-card__title">{title}</h3>
        {description != null && description !== "" ? (
          <p className="ops-rich-text-card__description">{description}</p>
        ) : null}
      </header>
      <div className="ops-rich-text-card__content">{children}</div>
    </article>
  );
}

export default RichTextCard;
