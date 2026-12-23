import { OpsText } from "../Primitives/typography";
import Checkbox from "@mui/material/Checkbox";
import type { HTMLAttributes, ReactNode } from "react";
import { PolyFormActionButton } from "../Content/PolyFormCards";

export interface PermissionCategoryPermission {
  /** Stable identifier for this granted permission. */
  id?: string;
  /** Optional machine-readable permission key. */
  code?: string;
  /** Human-readable permission name. */
  name: string;
  /** Optional explanation of the granted access. */
  description?: string;
  /** Whether this permission is enabled for the user. Defaults to true. */
  enabled?: boolean;
}

export interface PermissionCategoryData {
  /** Stable identifier for this category. */
  id?: string;
  /** Main permission category, such as Catalog & Inventory. */
  category: string;
  /** Permissions the user has in this category. */
  permissions: readonly PermissionCategoryPermission[];
  /** Optional summary of the category scope. */
  description?: ReactNode;
}

/** Caller-owned copy for permission counts, list names, and empty states. */
export interface PermissionCategoryCardLabels {
  permissionSingularLabel: string;
  permissionPluralLabel: string;
  permissionSummaryTemplate: string;
  permissionSummaryAriaLabelTemplate: string;
  permissionsListAriaLabelTemplate: string;
  emptyPermissionsLabel: string;
  selectAllLabel: string;
  deselectAllLabel: string;
}

export const DEFAULT_PERMISSION_CATEGORY_CARD_LABELS: PermissionCategoryCardLabels = {
  permissionSingularLabel: "permission",
  permissionPluralLabel: "permissions",
  permissionSummaryTemplate: "{count}",
  permissionSummaryAriaLabelTemplate: "{count} {unit} in {category}",
  permissionsListAriaLabelTemplate: "{category} permissions",
  emptyPermissionsLabel: "No permissions assigned in this category.",
  selectAllLabel: "Select all",
  deselectAllLabel: "Deselect all",
};

interface PermissionCategoryEditProps {
  /** Enable interactive edit mode with checkboxes and per-category Select all / Deselect all buttons. */
  editable?: boolean;
  /** Selected permission codes (or IDs/names fallback) when `editable` is true. */
  selectedCodes?: ReadonlySet<string> | readonly string[];
  /** Disables checkboxes and action buttons in edit mode. */
  disabled?: boolean;
  /** Callback invoked when a permission checkbox is toggled in edit mode. */
  onTogglePermission?: (code: string) => void;
  /** Callback invoked when the category "Select all" button is clicked. */
  onSelectAllCategory?: (codes: readonly string[]) => void;
  /** Callback invoked when the category "Deselect all" button is clicked. */
  onDeselectAllCategory?: (codes: readonly string[]) => void;
}

interface PermissionCategoryCardBaseProps extends Omit<HTMLAttributes<HTMLElement>, "title">, PermissionCategoryEditProps {
  /** Optional heading when rendering caller-provided permission rows. */
  title?: ReactNode;
  /** Override the category heading styling. */
  titleClassName?: string;
  /** Override the granted permissions list styling in each category. */
  contentClassName?: string;
  testId?: string;
}

export type PermissionCategoryCardProps =
  | (PermissionCategoryCardBaseProps & {
      /** Render multiple category panels. */
      categories: readonly PermissionCategoryData[];
      labels?: Partial<PermissionCategoryCardLabels>;
      category?: never;
      permissions?: never;
      description?: never;
      title?: never;
    })
  | (PermissionCategoryCardBaseProps & {
      /** Render one category panel. */
      categories?: never;
      labels?: Partial<PermissionCategoryCardLabels>;
      /** Main permission category, such as Catalog & Inventory. */
      category: string;
      /** Permissions the user has in this category. */
      permissions: readonly PermissionCategoryPermission[];
      /** Optional summary of the category scope. */
      description?: ReactNode;
      title?: never;
      children?: never;
    })
  | (Omit<PermissionCategoryCardBaseProps, "labels"> & {
      /** Legacy composition mode for applications that render their own permission rows. */
      title: ReactNode;
      children?: ReactNode;
      categories?: never;
      category?: never;
      permissions?: never;
      description?: never;
    });

const joinClasses = (...classes: Array<string | undefined | false>): string =>
  classes.filter(Boolean).join(" ");

const getPermissionKey = (permission: PermissionCategoryPermission): string =>
  permission.code ?? permission.id ?? permission.name;

function PermissionCategoryPanel({
  category,
  permissions,
  description,
  labels,
  className,
  titleClassName,
  contentClassName,
  rootProps,
  editable = false,
  selectedCodes,
  disabled = false,
  onTogglePermission,
  onSelectAllCategory,
  onDeselectAllCategory,
}: PermissionCategoryData &
  Pick<PermissionCategoryCardBaseProps, "className" | "titleClassName" | "contentClassName"> &
  PermissionCategoryEditProps & {
    labels: PermissionCategoryCardLabels;
    rootProps?: HTMLAttributes<HTMLElement>;
  }) {
  const permissionCount = permissions.length;
  const selectedSet = selectedCodes
    ? selectedCodes instanceof Set
      ? selectedCodes
      : new Set(selectedCodes)
    : null;

  const categoryKeys = permissions.map(getPermissionKey);
  const enabledCount = editable && selectedSet
    ? categoryKeys.filter((key) => selectedSet.has(key)).length
    : permissions.filter((permission) => permission.enabled !== false).length;

  const allSelectedInCategory = permissionCount > 0 && enabledCount === permissionCount;
  const noneSelectedInCategory = enabledCount === 0;
  const hasDisabled = enabledCount < permissionCount;
  const unitLabel = permissionCount === 1 ? labels.permissionSingularLabel : labels.permissionPluralLabel;
  const countDisplay = hasDisabled ? `${enabledCount} / ${permissionCount}` : String(permissionCount);

  return (
    <section
      {...rootProps}
      className={joinClasses("ops-permission-category-card", className)}
      style={
        editable
          ? {
              border: "1px solid #dce9df",
              borderRadius: 12,
              background: "#fff",
              display: "flex",
              flexDirection: "column",
              minWidth: 0,
              overflow: "hidden",
              ...rootProps?.style,
            }
          : rootProps?.style
      }
    >
      <header
        className="ops-permission-category-card__header"
        style={
          editable
            ? {
                padding: "12px 14px",
                borderBottom: "1px solid #e4ece6",
                background: "#f8fbf9",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
              }
            : undefined
        }
      >
        <div className="ops-permission-category-card__heading" style={{ minWidth: 0 }}>
          <OpsText
            kind="heading"
            component="h3"
            className={joinClasses("ops-permission-category-card__title", titleClassName)}
            sx={{
              margin: 0,
              color: "#173e2c",
              fontSize: editable ? "15px" : "20px",
              fontWeight: editable ? 700 : 750,
              lineHeight: 1.3,
              letterSpacing: editable ? undefined : "-.02em",
            }}
          >
            {category}
          </OpsText>
          {description ? (
            <OpsText kind="body" component="p" className="ops-permission-category-card__description">
              {description}
            </OpsText>
          ) : null}
        </div>
        {editable ? (
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
            <PolyFormActionButton
              type="button"
              appearance="secondary"
              size="small"
              onClick={() => onSelectAllCategory?.(categoryKeys)}
              disabled={disabled || allSelectedInCategory}
              sx={{
                fontSize: "11px !important",
                padding: "3px 8px !important",
                minHeight: "24px !important",
                minWidth: "0 !important",
                lineHeight: 1.2,
              }}
            >
              {labels.selectAllLabel}
            </PolyFormActionButton>
            <PolyFormActionButton
              type="button"
              appearance="secondary"
              variant="outlined"
              size="small"
              onClick={() => onDeselectAllCategory?.(categoryKeys)}
              disabled={disabled || noneSelectedInCategory}
              sx={{
                fontSize: "11px !important",
                padding: "3px 8px !important",
                minHeight: "24px !important",
                minWidth: "0 !important",
                lineHeight: 1.2,
              }}
            >
              {labels.deselectAllLabel}
            </PolyFormActionButton>
          </div>
        ) : (
          <OpsText
            kind="inherit"
            component="span"
            className="ops-permission-category-card__summary"
            sx={{
              color: hasDisabled && enabledCount === 0 ? "#b91c1c" : "#176443",
              backgroundColor: hasDisabled && enabledCount === 0 ? "#fef2f2" : undefined,
              fontSize: "12px",
              fontWeight: 700,
              lineHeight: 1.4,
            }}
            aria-label={labels.permissionSummaryAriaLabelTemplate
              .replace("{count}", countDisplay)
              .replace("{unit}", unitLabel)
              .replace("{permissionLabel}", unitLabel)
              .replace("{category}", category)}
          >
            {labels.permissionSummaryTemplate
              .replace("{count}", countDisplay)
              .replace("{unit}", unitLabel)
              .replace("{permissionLabel}", unitLabel)
              .replace("{category}", category)}
          </OpsText>
        )}
      </header>
      <div
        className={joinClasses("ops-permission-category-card__content", contentClassName)}
        style={editable ? { maxHeight: 340, overflowY: "auto", padding: "6px 0" } : undefined}
      >
        {permissionCount > 0 ? (
          editable ? (
            <div aria-label={labels.permissionsListAriaLabelTemplate.replace("{category}", category)}>
              {permissions.map((permission, index) => {
                const key = getPermissionKey(permission);
                const checked = selectedSet ? selectedSet.has(key) : permission.enabled !== false;
                return (
                  <label
                    key={permission.id ?? permission.code ?? `${permission.name}-${index}`}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 8,
                      padding: "8px 14px",
                      cursor: disabled ? "default" : "pointer",
                      borderBottom: "1px solid #f1f5f3",
                      background: checked ? "#f4fbf7" : "transparent",
                      transition: "background-color 120ms ease",
                    }}
                  >
                    <Checkbox
                      checked={checked}
                      disabled={disabled}
                      size="small"
                      onChange={() => onTogglePermission?.(key)}
                      sx={{
                        padding: "2px",
                        marginTop: "1px",
                        color: "#94a3b8",
                        "&.Mui-checked": { color: "#087d70" },
                      }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
                        <OpsText
                          kind="inherit"
                          component="span"
                          sx={{ fontSize: 13.5, fontWeight: 700, color: checked ? "#173e2c" : "#334155" }}
                        >
                          {permission.name}
                        </OpsText>
                        {permission.code ? (
                          <OpsText
                            kind="inherit"
                            component="code"
                            sx={{ fontSize: 10.5, fontFamily: "var(--ops-font-mono)", color: "#64748b" }}
                          >
                            {permission.code}
                          </OpsText>
                        ) : null}
                      </div>
                      {permission.description ? (
                        <OpsText
                          kind="inherit"
                          component="span"
                          sx={{ display: "block", fontSize: 12, color: "#64748b", lineHeight: 1.4, marginTop: 2 }}
                        >
                          {permission.description}
                        </OpsText>
                      ) : null}
                    </div>
                  </label>
                );
              })}
            </div>
          ) : (
            <ul
              className="ops-permission-category-card__permissions"
              aria-label={labels.permissionsListAriaLabelTemplate.replace("{category}", category)}
            >
              {permissions.map((permission, index) => {
                const isEnabled = permission.enabled !== false;
                return (
                  <li
                    className="ops-permission-category-card__permission"
                    key={permission.id ?? permission.code ?? `${permission.name}-${index}`}
                    style={isEnabled ? undefined : { opacity: 0.68 }}
                  >
                    <span
                      className="ops-permission-category-card__check"
                      aria-hidden="true"
                      style={
                        isEnabled
                          ? undefined
                          : { color: "#b91c1c", backgroundColor: "#fee2e2" }
                      }
                    >
                      {isEnabled ? (
                        <svg viewBox="0 0 20 20" fill="none">
                          <path d="m5 10.5 3.2 3.2L15.5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 20 20" fill="none">
                          <path d="M6 6l8 8M14 6l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    <div className="ops-permission-category-card__permission-copy">
                      <div className="ops-permission-category-card__permission-heading">
                        <OpsText
                          kind="inherit"
                          component="span"
                          className="ops-permission-category-card__permission-name"
                          sx={{ color: isEnabled ? "#193c2a" : "#64748b", fontSize: "16px", fontWeight: 700, lineHeight: 1.4 }}
                        >
                          {permission.name}
                        </OpsText>
                        {permission.code ? (
                          <OpsText
                            kind="inherit"
                            component="code"
                            className="ops-permission-category-card__permission-code"
                            sx={{ color: "#718274", fontFamily: "var(--ops-font-mono)", fontSize: "11px", fontWeight: 600 }}
                          >
                            {permission.code}
                          </OpsText>
                        ) : null}
                      </div>
                      {permission.description ? (
                        <OpsText
                          kind="inherit"
                          component="span"
                          className="ops-permission-category-card__permission-description"
                          sx={{ color: "#66746a", display: "block", fontSize: "14px", lineHeight: 1.5 }}
                        >
                          {permission.description}
                        </OpsText>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )
        ) : (
          <OpsText kind="body" component="p" className="ops-permission-category-card__empty">
            {labels.emptyPermissionsLabel}
          </OpsText>
        )}
      </div>
    </section>
  );
}

/** Render one category panel or an array of category panels for a user's permissions (view or edit mode). */
export function PermissionCategoryCard(props: PermissionCategoryCardProps) {
  if (props.categories) {
    const {
      categories,
      labels: suppliedLabels,
      className,
      titleClassName,
      contentClassName,
      testId = "permission-category-card-list",
      editable,
      selectedCodes,
      disabled,
      onTogglePermission,
      onSelectAllCategory,
      onDeselectAllCategory,
      ...rootProps
    } = props;
    const labels: PermissionCategoryCardLabels = { ...DEFAULT_PERMISSION_CATEGORY_CARD_LABELS, ...suppliedLabels };
    return (
      <div
        data-testid={testId}
        data-test-id={testId}
        {...rootProps}
        className={joinClasses("ops-permission-category-card-list", className)}
      >
        {categories.map((category) => (
          <PermissionCategoryPanel
            key={category.id ?? category.category}
            {...category}
            labels={labels}
            titleClassName={titleClassName}
            contentClassName={contentClassName}
            editable={editable}
            selectedCodes={selectedCodes}
            disabled={disabled}
            onTogglePermission={onTogglePermission}
            onSelectAllCategory={onSelectAllCategory}
            onDeselectAllCategory={onDeselectAllCategory}
          />
        ))}
      </div>
    );
  }

  if ("title" in props && props.title !== undefined) {
    const { title, children, className, titleClassName, contentClassName, testId = "permission-category-card", ...rootProps } = props;
    return (
      <section data-testid={testId} data-test-id={testId} {...rootProps} className={joinClasses("ops-permission-category-card", className)}>
        <header className="ops-permission-category-card__header">
          <div className="ops-permission-category-card__heading">
            <OpsText
              kind="heading"
              component="h3"
              className={joinClasses("ops-permission-category-card__title", titleClassName)}
              sx={{ margin: 0, color: "#173e2c", fontSize: "20px", fontWeight: 750, lineHeight: 1.35, letterSpacing: "-.02em" }}
            >
              {title}
            </OpsText>
          </div>
        </header>
        <div className={joinClasses("ops-permission-category-card__content", contentClassName)}>
          {children}
        </div>
      </section>
    );
  }

  const {
    category,
    permissions,
    description,
    labels: suppliedLabels,
    className,
    titleClassName,
    contentClassName,
    testId = "permission-category-card",
    editable,
    selectedCodes,
    disabled,
    onTogglePermission,
    onSelectAllCategory,
    onDeselectAllCategory,
    ...rootProps
  } = props as Extract<PermissionCategoryCardProps, { category: string }>;
  const labels: PermissionCategoryCardLabels = { ...DEFAULT_PERMISSION_CATEGORY_CARD_LABELS, ...suppliedLabels };
  return (
    <PermissionCategoryPanel
      category={category}
      permissions={permissions}
      description={description}
      labels={labels}
      className={className}
      titleClassName={titleClassName}
      contentClassName={contentClassName}
      editable={editable}
      selectedCodes={selectedCodes}
      disabled={disabled}
      onTogglePermission={onTogglePermission}
      onSelectAllCategory={onSelectAllCategory}
      onDeselectAllCategory={onDeselectAllCategory}
      rootProps={{ ...rootProps, "data-testid": testId, "data-test-id": testId } as HTMLAttributes<HTMLElement>}
    />
  );
}
