import { useEffect, useRef, useState } from "react";
import type React from "react";
import { AppPopover as Popover } from "../Primitives/navigation";
import TagOutlined from "@mui/icons-material/TagOutlined";
import { OpsText } from "../Primitives/typography";
import { OpsPressable } from "../Primitives/inputs";
import styles from "../../styles/grid.module.scss";

export interface GridIdentifierListCardProps {
  /** Short identifier category shown in the card heading. */
  label: string;
  /** Card title override. */
  title?: string;
  /** Supporting text override beneath the title. */
  subtitle?: string;
  /** All generated display and accessibility copy. */
  labels: GridIdentifierListLabels;
  /** IDs displayed in the card. */
  values?: readonly (string | number)[];
  /** Single ID shorthand. */
  id?: string | number;
  /** Empty-state copy override. */
  emptyText?: string;
  className?: string;
}

export interface GridIdentifierListLabels {
  titleTemplate: string;
  defaultSubtitle: string;
  emptyText: string;
  totalTemplate: string;
  identifiersAriaTemplate: string;
  triggerAriaTemplate: string;
}

export interface GridIdentifierListCellProps extends GridIdentifierListCardProps {
  /** Opens the popover on mount, useful when showcasing the component. */
  defaultOpen?: boolean;
  /** Accessible label for the trigger. */
  ariaLabel?: string;
}

function normalizeIds(values?: readonly (string | number)[], id?: string | number): string[] {
  return (values ?? (id != null ? [id] : [])).map(String).map((value) => value.trim()).filter(Boolean);
}

const interpolate = (template: string | undefined, values: Record<string, string | number>, fallback: string): string =>
  (template ?? fallback).replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

/** A compact, searchable-grid-friendly identifier count that opens a scrollable ID list. */
export function GridIdentifierListCard({
  label,
  title,
  subtitle,
  labels,
  values,
  id,
  emptyText,
  className,
}: Readonly<GridIdentifierListCardProps>): React.JSX.Element {
  const ids = normalizeIds(values, id);
  const resolvedTitle = title ?? interpolate(labels.titleTemplate, { label }, "{label} IDs");
  const resolvedSubtitle = subtitle ?? labels.defaultSubtitle ?? "";
  const resolvedEmptyText = emptyText ?? labels.emptyText ?? "No identifiers provided.";
  return (
    <section aria-label={resolvedTitle} className={`${styles.identifierCard} ${className ?? ""}`.trim()}>
      <header className={styles.identifierHeader}>
        <div className={styles.identifierHeading}>
          <OpsText kind="heading" component="h3">{resolvedTitle}</OpsText>
          {resolvedSubtitle && <OpsText kind="body" component="p">{resolvedSubtitle}</OpsText>}
        </div>
        <OpsText kind="inherit" component="span" className={styles.identifierTotal}>{interpolate(labels.totalTemplate, { count: ids.length }, "{count} total")}</OpsText>
      </header>
      {ids.length > 0 ? (
        <div className={styles.identifierValues} aria-label={interpolate(labels.identifiersAriaTemplate, { count: ids.length, label }, "{count} {label} identifiers")}>
          {ids.map((value, index) => (
            <OpsText kind="inherit" component="span" className={styles.identifierValue} key={`${value}-${index}`}>{value}</OpsText>
          ))}
        </div>
      ) : (
        <OpsText kind="body" component="p" className={styles.identifierEmpty}>{resolvedEmptyText}</OpsText>
      )}
    </section>
  );
}

/** Compact identifier count for a grid cell; opens a scrollable list on click. */
export function GridIdentifierListCell({
  label,
  title,
  subtitle,
  labels,
  values,
  id,
  emptyText,
  defaultOpen = false,
  ariaLabel,
  className,
}: Readonly<GridIdentifierListCellProps>): React.JSX.Element {
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const ids = normalizeIds(values, id);
  const open = Boolean(anchorEl);

  useEffect(() => {
    if (defaultOpen && anchorRef.current) setAnchorEl(anchorRef.current);
  }, [defaultOpen]);

  return (
    <>
      <span ref={anchorRef} className={`${styles.identifierTriggerAnchor} ${className ?? ""}`.trim()}>
        <OpsPressable
          aria-label={ariaLabel ?? interpolate(labels.triggerAriaTemplate, { count: ids.length, label }, "Show {count} {label} identifiers")}
          aria-expanded={open}
          aria-haspopup="dialog"
          className={styles.identifierTrigger}
          onClick={() => setAnchorEl((current) => current ? null : anchorRef.current)}
          type="button"
        >
          <TagOutlined aria-hidden="true" className={styles.identifierTriggerIcon} />
          <OpsText kind="inherit" component="span">{label}</OpsText>
          <OpsText kind="inherit" component="span" className={styles.identifierCount}>{ids.length}</OpsText>
        </OpsPressable>
      </span>
      <Popover
        anchorEl={anchorEl}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        classes={{ paper: styles.identifierPopoverPaper }}
        onClose={() => setAnchorEl(null)}
        open={open}
        sx={{ zIndex: 1500 }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
      >
        <GridIdentifierListCard
          emptyText={emptyText}
          id={id}
          label={label}
          labels={labels}
          subtitle={subtitle}
          title={title}
          values={ids}
        />
      </Popover>
    </>
  );
}

export default GridIdentifierListCell;
