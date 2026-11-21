import { OpsText } from "../Primitives/typography";
import type { HTMLAttributes } from "react";

export interface PermissionCardPermission {
  /** Stable identifier for the permission row. */
  id?: string;
  /** Permission key or machine-readable code. */
  code: string;
  /** Human-readable permission name. */
  name: string;
  /** Optional explanation shown below the name. */
  description?: string;
  /** Whether this permission is currently granted/enabled. */
  enabled?: boolean;
}

export interface PermissionCardLabels {
  enabled: string;
  disabled: string;
}

interface PermissionCardStyleProps {
  /** Override the code badge styling. */
  codeClassName?: string;
  /** Override the text container styling. */
  contentClassName?: string;
  /** Override the permission name styling. */
  nameClassName?: string;
  /** Override the description styling. */
  descriptionClassName?: string;
}

type PermissionCardRootProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & PermissionCardStyleProps;

type PermissionCardCopyProps = {
  /** Caller-owned state labels shown when a permission's enabled value is present. */
  labels: PermissionCardLabels;
};

export type PermissionCardProps = PermissionCardRootProps & PermissionCardCopyProps & (
  | {
      /** Render a list of permission cards. */
      permissions: readonly PermissionCardPermission[];
      code?: never;
      name?: never;
      description?: never;
      enabled?: never;
    }
  | {
      /** Permission key or machine-readable code for a single card. */
      code: string;
      /** Human-readable permission name for a single card. */
      name: string;
      description?: string;
      enabled?: boolean;
      permissions?: never;
    }
);

const joinClasses = (...classes: Array<string | undefined | false>): string =>
  classes.filter(Boolean).join(" ");

type PermissionCardRowProps = PermissionCardPermission & PermissionCardStyleProps & {
  labels: PermissionCardLabels;
  listItem?: boolean;
  className?: string;
  rootProps?: HTMLAttributes<HTMLDivElement>;
};

const PermissionCardRow = ({
  code,
  name,
  description,
  enabled,
  labels,
  codeClassName,
  contentClassName,
  nameClassName,
  descriptionClassName,
  listItem = false,
  className,
  rootProps,
}: PermissionCardRowProps) => (
  <div {...rootProps} className={joinClasses("ops-permission-card", className)} role={listItem ? "listitem" : rootProps?.role}>
    <div className="ops-permission-card__header">
      <OpsText kind="inherit" component="span" className={joinClasses("ops-permission-card__code", codeClassName)}>
        {code}
      </OpsText>
      {enabled != null && (
        <OpsText kind="inherit" component="span"
          className={`ops-pill ops-pill--${enabled ? "green" : "red"} ops-permission-card__status`}
        >
          {enabled ? labels.enabled : labels.disabled}
        </OpsText>
      )}
    </div>
    <div className={joinClasses("ops-permission-card__content", contentClassName)}>
      <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} className={joinClasses("ops-permission-card__name", nameClassName)}>
        {name}
      </OpsText>
      {description ? (
        <OpsText kind="inherit" component="span" className={joinClasses("ops-permission-card__description", descriptionClassName)}>
          {description}
        </OpsText>
      ) : null}
    </div>
  </div>
);

/** A permission card that can render one permission or a responsive list. */
export function PermissionCard(props: PermissionCardProps) {
  if ("permissions" in props && props.permissions) {
    const {
      permissions,
      labels,
      className,
      codeClassName,
      contentClassName,
      nameClassName,
      descriptionClassName,
      ...rootProps
    } = props;
    return (
      <div {...rootProps} className={joinClasses("ops-permission-card-list", className)} role="list">
        {permissions.map((permission, index) => (
          <PermissionCardRow
            key={permission.id ?? permission.code ?? index}
            {...permission}
            labels={labels}
            codeClassName={codeClassName}
            contentClassName={contentClassName}
            nameClassName={nameClassName}
            descriptionClassName={descriptionClassName}
            listItem
          />
        ))}
      </div>
    );
  }

  const {
    code,
    name,
    description,
    enabled,
    labels,
    className,
    codeClassName,
    contentClassName,
    nameClassName,
    descriptionClassName,
    ...rootProps
  } = props;

  return (
    <PermissionCardRow
      code={code}
      name={name}
      description={description}
      enabled={enabled}
      labels={labels}
      codeClassName={codeClassName}
      contentClassName={contentClassName}
      nameClassName={nameClassName}
      descriptionClassName={descriptionClassName}
      className={className}
      rootProps={rootProps}
    />
  );
}
