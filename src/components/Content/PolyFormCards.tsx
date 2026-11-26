import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import { OpsText } from "../Primitives/typography";
import { useState, type ReactNode } from "react";
import Button, { type ButtonProps } from "@mui/material/Button";
import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Paper from "@mui/material/Paper";
import { AppCircularProgress } from "../Primitives/feedback";
import styles from "../../styles/core.module.scss";

export interface PolyFormCardGridProps {
  children: ReactNode;
  columns?: 1 | 2 | 3 | 4;
  layout?: "grid" | "masonry";
  className?: string;
  label?: string;
}

export const PolyFormCardGrid = ({
  children,
  columns = 3,
  layout = "grid",
  className,
  label,
}: Readonly<PolyFormCardGridProps>): JSX.Element => (
  <Box
    className={[
      styles.grid,
      styles[`grid${columns}`],
      layout === "masonry" ? styles.masonry : undefined,
      className,
    ]
      .filter(Boolean)
      .join(" ")}
    aria-label={label}
  >
    {children}
  </Box>
);

export const OpsCardGrid = PolyFormCardGrid;

export interface PolyFormContentCardProps {
  title: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  headerAction?: ReactNode;
  children: ReactNode;
  variant?: "default" | "view";
  className?: string;
  testId?: string;
}

export const PolyFormContentCard = ({
  title,
  subtitle,
  badge,
  headerAction,
  children,
  variant = "default",
  className,
  testId,
}: Readonly<PolyFormContentCardProps>): JSX.Element => (
  <Paper
    component="section"
    elevation={0}
    className={[
      styles.card,
      variant === "view" ? styles.cardView : undefined,
      className,
    ].filter(Boolean).join(" ")}
    aria-label={typeof title === "string" ? title : undefined}
    data-test-id={testId}
  >
    <header className={styles.cardHeader}>
      <div className={styles.cardHeading}>
        <OpsText kind="heading" component="h3" className={styles.cardTitle}>
          {title}
        </OpsText>
        {subtitle && (
          <OpsText kind="body" component="p" className={styles.cardSubtitle}>
            {subtitle}
          </OpsText>
        )}
      </div>
      {(badge != null || headerAction != null) && (
        <div className={styles.cardHeaderAction}>
          {badge != null && <OpsText kind="inherit" component="span" className={styles.badge}>{badge}</OpsText>}
          {headerAction}
        </div>
      )}
    </header>
    <div className={styles.cardBody}>{children}</div>
  </Paper>
);

export const OpsFormCard = PolyFormContentCard;

export interface PolyFormCheckboxOptionProps {
  checked: boolean;
  disabled?: boolean;
  label: string;
  description?: string;
  onChange: (checked: boolean) => void;
  testId?: string;
}

/** Shared choice row for grouped permission and capability cards. */
export const PolyFormCheckboxOption = ({
  checked,
  disabled = false,
  label,
  description,
  onChange,
  testId,
}: Readonly<PolyFormCheckboxOptionProps>): JSX.Element => (
  <FormControlLabel
    className={styles.option}
    data-test-id={testId}
    control={
      <Checkbox
        checked={checked}
        disabled={disabled}
        size="small"
        onChange={(_, nextChecked) => onChange(nextChecked)}
        inputProps={{ "aria-label": label }}
      />
    }
    label={
      <span className={styles.optionCopy}>
        <OpsText kind="inherit" component="span" className={styles.optionTitle}>{label}</OpsText>
        {description && <OpsText kind="inherit" component="span" className={styles.optionDescription}>{description}</OpsText>}
      </span>
    }
  />
);

export interface PolyFormActionRowProps {
  children: ReactNode;
  className?: string;
  testId?: string;
}

export const PolyFormActionRow = ({
  children,
  className,
  testId,
}: Readonly<PolyFormActionRowProps>): JSX.Element => (
  <div
    className={[styles.actionRow, className].filter(Boolean).join(" ")}
    data-test-id={testId}
  >
    {children}
  </div>
);

export interface PolyFormActionButtonProps extends Omit<ButtonProps, "color"> {
  appearance?: "primary" | "secondary" | "teal" | "green";
}

export const PolyFormActionButton = ({
  appearance = "primary",
  className,
  ...props
}: Readonly<PolyFormActionButtonProps>): JSX.Element => (
  <Button
    {...props}
    className={[
      styles.actionButton,
      styles[`actionButton${appearance === "primary" ? "Primary" : appearance === "teal" ? "Teal" : appearance === "green" ? "Green" : "Secondary"}`],
      className,
    ].filter(Boolean).join(" ")}
  />
);

export interface PolyFormFillTestDataButtonProps extends Omit<PolyFormActionButtonProps, "appearance" | "children" | "onClick" | "startIcon" | "type"> {
  onClick: () => void | Promise<void>;
  onLoadingChange?: (loading: boolean) => void;
  label?: ReactNode;
  loadingLabel?: ReactNode;
  loadingAriaLabel?: string;
}

/** Shared async fill-data action with a button-level progress indicator. */
export const PolyFormFillTestDataButton = ({
  onClick,
  onLoadingChange,
  label = "Fill test data",
  loadingLabel = "Filling test data…",
  loadingAriaLabel = "Filling test data",
  disabled = false,
  ...props
}: Readonly<PolyFormFillTestDataButtonProps>): JSX.Element => {
  const [loading, setLoading] = useState(false);

  const handleClick = async (): Promise<void> => {
    if (loading || disabled) return;

    setLoading(true);
    onLoadingChange?.(true);
    try {
      if (typeof window !== "undefined" && window.requestAnimationFrame) {
        await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
      }
      await onClick();
      if (typeof window !== "undefined" && window.requestAnimationFrame) {
        await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
      }
    } finally {
      setLoading(false);
      onLoadingChange?.(false);
    }
  };

  return (
    <PolyFormActionButton
      {...props}
      type="button"
      appearance="secondary"
      startIcon={loading ? <AppCircularProgress size={16} color="inherit" aria-label={loadingAriaLabel} /> : <AutoAwesomeOutlinedIcon />}
      onClick={() => void handleClick()}
      disabled={disabled || loading}
    >
      {loading ? loadingLabel : label}
    </PolyFormActionButton>
  );
};

export interface PolyFormLayoutProps {
  children: ReactNode;
  className?: string;
  testId?: string;
}

export const PolyFormLayout = ({
  children,
  className,
  testId,
}: Readonly<PolyFormLayoutProps>): JSX.Element => (
  <div className={[styles.layout, className].filter(Boolean).join(" ")} data-test-id={testId}>
    {children}
  </div>
);

export interface PolyFormGridFrameProps {
  children: ReactNode;
  className?: string;
  flushTop?: boolean;
}

/** Consistent sizing wrapper for data grids embedded in a PolyForm card. */
export const PolyFormGridFrame = ({
  children,
  className,
  flushTop = false,
}: Readonly<PolyFormGridFrameProps>): JSX.Element => (
  <div
    className={[
      styles.gridFrame,
      flushTop ? styles.gridFrameFlushTop : "",
      className,
    ].filter(Boolean).join(" ")}
  >
    {children}
  </div>
);

export default PolyFormCardGrid;
