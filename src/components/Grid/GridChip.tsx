
import { OpsText } from "../Primitives/typography";
import { OpsPressable } from "../Primitives/inputs";
import styles from "../../styles/grid.module.scss";

export type GridChipTone = "cyan" | "blue" | "green" | "amber" | "rose" | "purple" | "teal" | "slate";

export interface GridChipProps {
  label: React.ReactNode;
  leadingIcon?: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  tone?: GridChipTone;
  disabled?: boolean;
  testId?: string;
  className?: string;
  title?: string;
  style?: React.CSSProperties;
  "aria-label"?: string;
}

const TONE_CLASSES: Record<GridChipTone, string> = {
  cyan: styles.listChipCyan,
  blue: styles.listChipBlue,
  green: styles.listChipGreen,
  amber: styles.listChipAmber,
  rose: styles.listChipRose,
  purple: styles.listChipPurple,
  teal: styles.listChipTeal,
  slate: styles.listChipSlate,
};

/** Shared compact chip button for clickable count and status cells. */
export function GridChip({
  label,
  leadingIcon,
  onClick,
  tone = "cyan",
  disabled = false,
  testId = "super-data-grid-chip",
  className,
  title,
  style,
  "aria-label": ariaLabel,
}: Readonly<GridChipProps>) {
  const toneClass = TONE_CLASSES[tone];
  const content = (
    <>
      {leadingIcon != null && (
        <OpsText kind="inherit" component="span" className={styles.gridChipLeadingIcon} aria-hidden="true">
          {leadingIcon}
        </OpsText>
      )}
      {label}
    </>
  );

  if (onClick == null) {
    return (
      <OpsText kind="inherit" component="span"
        className={`${styles.listChip} ${toneClass} ${className ?? ""}`.trim()}
        data-test-id={testId}
        aria-label={ariaLabel}
        title={title}
        style={style}
      >
        {content}
      </OpsText>
    );
  }

  return (
    <OpsPressable
      type="button"
      className={`${styles.gridChipButton} ${toneClass} ${className ?? ""}`.trim()}
      onClick={onClick}
      disabled={disabled}
      data-test-id={testId}
      aria-label={ariaLabel}
      title={title}
      style={style}
    >
      {content}
    </OpsPressable>
  );
}

export default GridChip;

