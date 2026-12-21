import type { CSSProperties, MouseEvent, ReactNode } from "react";
import type { ButtonProps } from "@simplishelf/polyform/mui";
import Tooltip from "@mui/material/Tooltip";
import { GridActionButton } from "../Primitives/inputs";
import styles from "../../styles/grid.module.scss";

export interface GridActionDefinition {
  key: string;
  label: string;
  icon?: ReactNode;
  href?: string;
  color?: ButtonProps["color"];
  /** Optional CSS color applied to the action label and icon. */
  textColor?: string;
  dataTestId?: string;
  ariaLabel?: string;
  disabled?: boolean;
  tooltip?: ReactNode;
  className?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}

export interface GridActionsCellClasses {
  root?: string;
  button?: string;
  destructiveButton?: string;
  wrapper?: string;
}

export interface GridActionsCellProps {
  actions: readonly GridActionDefinition[];
  emptyText?: string;
  /** Render actions on one line instead of the default two buttons per row. */
  layout?: "grid" | "inline" | "compact";
  /** Render compact icon-only buttons with accessible labels. */
  iconOnly?: boolean;
  className?: string;
  classes?: GridActionsCellClasses;
}

/** Reusable row actions using PolyForm buttons, arranged two per row by default. */
export function GridActionsCell({
  actions,
  emptyText,
  layout = "grid",
  iconOnly = false,
  className,
  classes = {},
}: Readonly<GridActionsCellProps>): JSX.Element {
  if (actions.length === 0) {
    return <span className={`${styles.gridActionsEmpty} ${classes.root ?? ""} ${className ?? ""}`.trim()}>{emptyText}</span>;
  }

  const rootClassName = layout === "inline"
    ? styles.gridActionsCellInline
    : layout === "compact"
      ? styles.gridActionsCellCompact
      : styles.gridActionsCell;

  return (
    <div
      className={`${rootClassName} ${classes.root ?? ""} ${className ?? ""}`.trim()}
      data-opscards-actions-layout={layout}
    >
      {actions.map((action, index) => {
        const identity = `${action.key} ${action.label}`;
        const isDestructive = action.color === "error" || /(deactivate|delete|cancel)/i.test(identity);
        const isSuccess = action.color === "success";
        const isReturn = /start.?return/i.test(identity);
        const isView = /\bview\b/i.test(identity);
        const isEdit = /\bedit\b/i.test(identity);
        const semanticClass = isDestructive
          ? styles.gridActionButtonDestructive
          : isSuccess
            ? styles.gridActionButtonSuccess
            : isReturn
              ? styles.gridActionButtonReturn
              : isView
                ? styles.gridActionButtonView
                : isEdit
                  ? styles.gridActionButtonEdit
                  : "";
        const button = (
          <GridActionButton
            href={action.href}
            appearance="secondary"
            size="small"
            disabled={action.disabled}
            data-test-id={action.dataTestId}
            data-testid={action.dataTestId}
            aria-label={action.ariaLabel ?? action.label}
            startIcon={action.icon}
            style={action.textColor ? { "--grid-action-text-color": action.textColor } as CSSProperties : undefined}
            onClick={(event) => {
              event.stopPropagation();
              if (action.href === "#") event.preventDefault();
              action.onClick?.(event);
            }}
            className={`${styles.gridActionButton} ${iconOnly ? styles.gridActionButtonIconOnly : ""} ${semanticClass} ${classes.button ?? ""} ${isDestructive ? classes.destructiveButton ?? "" : ""} ${action.className ?? ""}`.trim()}
          >
            <span className={iconOnly ? styles.gridActionButtonLabelHidden : undefined}>
              {action.label}
            </span>
          </GridActionButton>
        );
        const key = action.key || `${action.label}-${index}`;
        const wrappedButton = (
          <span key={key} className={`${styles.gridActionWrapper} ${classes.wrapper ?? ""}`.trim()}>
            {button}
          </span>
        );

        return action.tooltip || iconOnly
          ? <Tooltip key={key} title={action.tooltip ?? action.label} arrow>{wrappedButton}</Tooltip>
          : wrappedButton;
      })}
    </div>
  );
}

export default GridActionsCell;
