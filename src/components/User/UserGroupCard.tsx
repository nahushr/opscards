import { OpsText } from "../Primitives/typography";
import type { HTMLAttributes, ReactNode } from "react";

export interface UserGroupCardLabels {
  memberCountTemplate: string;
}

export const DEFAULT_USER_GROUP_CARD_LABELS: UserGroupCardLabels = {
  memberCountTemplate: "{count} members",
};

export interface UserGroupCardProps extends HTMLAttributes<HTMLElement> {
  /** Caller-owned member count copy when metadata is not supplied. */
  labels?: Partial<UserGroupCardLabels>;
  /** Group display name. */
  name: ReactNode;
  /** Optional group description. */
  description?: ReactNode;
  /** Optional icon rendered in the leading tile. */
  icon?: ReactNode;
  /** Optional metadata, such as a formatted creation date. */
  metadata?: ReactNode;
  /** Optional internal group identifier. */
  code?: string;
  /** Optional count of group members. */
  memberCount?: number;
  /** Override the icon tile styling. */
  iconClassName?: string;
  /** Override the name styling. */
  nameClassName?: string;
  /** Override the description styling. */
  descriptionClassName?: string;
  /** Override the metadata row styling. */
  metadataClassName?: string;
  testId?: string;
}

const joinClasses = (...classes: Array<string | undefined | false>): string =>
  classes.filter(Boolean).join(" ");

/** A reusable user-group card for membership summaries and access dialogs. */
export function UserGroupCard({
  labels: suppliedLabels,
  name,
  description,
  icon,
  metadata,
  code,
  memberCount,
  className,
  iconClassName,
  nameClassName,
  descriptionClassName,
  metadataClassName,
  testId = "user-group-card",
  ...rootProps
}: UserGroupCardProps) {
  const labels: UserGroupCardLabels = { ...DEFAULT_USER_GROUP_CARD_LABELS, ...suppliedLabels };
  const metaContent = metadata ?? (
    memberCount != null ? <OpsText kind="inherit" component="span">{labels.memberCountTemplate.replace("{count}", String(memberCount))}</OpsText> : null
  );

  return (
    <article data-testid={testId} data-test-id={testId} {...rootProps} className={joinClasses("ops-user-group-card", className)}>
      <div className="ops-user-group-card__heading">
        {icon != null ? (
          <OpsText kind="inherit" component="span" className={joinClasses("ops-user-group-card__icon", iconClassName)}>
            {icon}
          </OpsText>
        ) : null}
        <div className="ops-user-group-card__heading-copy">
          {code ? <OpsText kind="inherit" component="span" className="ops-user-group-card__code">{code}</OpsText> : null}
          <OpsText kind="heading" component="h3" className={joinClasses("ops-user-group-card__name", nameClassName)}>{name}</OpsText>
        </div>
      </div>
      {description != null && description !== "" ? (
        <OpsText kind="body" component="p" className={joinClasses("ops-user-group-card__description", descriptionClassName)}>
          {description}
        </OpsText>
      ) : null}
      {metaContent != null ? (
        <div className={joinClasses("ops-user-group-card__metadata", metadataClassName)}>
          {metaContent}
        </div>
      ) : null}
    </article>
  );
}
