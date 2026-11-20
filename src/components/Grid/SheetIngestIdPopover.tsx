import { OpsText } from "../Primitives/typography";
import { OpsPressable } from "../Primitives/inputs";
import { useEffect, useRef, useState } from "react";
import type React from "react";
import Popover from "@mui/material/Popover";
import VpnKeyOutlined from "@mui/icons-material/VpnKeyOutlined";

import styles from "../../styles/grid.module.scss";

export interface SheetIngestIdPopoverProps {
  /** Short label shown on the trigger chip. */
  label: string;
  /** IDs displayed in the popup. */
  values?: readonly (string | number)[];
  /** Single ID shorthand. */
  id?: string | number;
  /** Opens the popover on mount, useful when showcasing the card. */
  defaultOpen?: boolean;
  /** Accessible label for the trigger. */
  ariaLabel?: string;
}

export interface SheetIngestIdCardProps {
  /** Heading shown above the identifiers. */
  label: string;
  /** Optional custom card title. Defaults to the label followed by "IDs". */
  title?: string;
  /** Optional supporting text shown below the title. */
  subtitle?: string;
  /** IDs displayed in the card. */
  values?: readonly (string | number)[];
  /** Single ID shorthand. */
  id?: string | number;
  className?: string;
}

function normalizeIds(values?: readonly (string | number)[], id?: string | number): string[] {
  return (values ?? (id != null ? [id] : [])).map(String).map((value) => value.trim()).filter(Boolean);
}

/** Standalone card used as the contents of SheetIngestIdPopover. */
export function SheetIngestIdCard({
  label,
  title = `${label} IDs`,
  subtitle = "IDs included in this spreadsheet row",
  values,
  id,
  className,
}: Readonly<SheetIngestIdCardProps>): React.JSX.Element {
  const ids = normalizeIds(values, id);
  return (
    <section aria-label={title} className={`${styles.idCard} ${className ?? ""}`.trim()}>
      <header className={styles.popoverHeader}>
        <div>
          <OpsText kind="heading" component="h3">{title}</OpsText>
          {subtitle && <OpsText kind="body" component="p">{subtitle}</OpsText>}
        </div>
        <OpsText kind="inherit" component="span" className={styles.total}>{ids.length} total</OpsText>
      </header>
      {ids.length > 0 ? (
        <div className={styles.values}>
          {ids.map((value, index) => (
            <OpsText kind="inherit" component="span" className={styles.value} key={`${value}-${index}`}>{value}</OpsText>
          ))}
        </div>
      ) : (
        <OpsText kind="body" component="p" className={styles.empty}>No IDs provided.</OpsText>
      )}
    </section>
  );
}

/** A compact count chip that opens the reusable ID card in a popover. */
export const SheetIngestIdPopover = ({
  label,
  values,
  id,
  defaultOpen = false,
  ariaLabel,
}: SheetIngestIdPopoverProps): React.JSX.Element => {
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const ids = normalizeIds(values, id);
  const open = Boolean(anchorEl);

  useEffect(() => {
    if (defaultOpen && anchorRef.current) setAnchorEl(anchorRef.current);
  }, [defaultOpen]);

  return (
    <>
      <span ref={anchorRef} className={styles.triggerAnchor}>
        <OpsPressable
          aria-label={ariaLabel ?? `${ids.length} ${label.toLowerCase()} IDs`}
          aria-expanded={open}
          aria-haspopup="dialog"
          className={styles.trigger}
          onClick={() => setAnchorEl((current) => current ? null : anchorRef.current)}
          type="button"
        >
          <VpnKeyOutlined aria-hidden="true" className={styles.triggerIcon} />
          <OpsText kind="inherit" component="span">{label}</OpsText>
          <OpsText kind="inherit" component="span" className={styles.count}>{ids.length}</OpsText>
        </OpsPressable>
      </span>
      <Popover
        anchorEl={anchorEl}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        classes={{ paper: styles.popoverPaper }}
        onClose={() => setAnchorEl(null)}
        open={open}
        sx={{ zIndex: 1500 }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
      >
        <SheetIngestIdCard label={label} values={ids} />
      </Popover>
    </>
  );
};

export default SheetIngestIdPopover;
