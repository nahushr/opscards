import { OpsText } from "../Primitives/typography";
import { OpsPressable } from "../Primitives/inputs";
import { useState } from "react";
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
  /** Accessible label for the trigger. */
  ariaLabel?: string;
}

/** A compact count chip that opens a scrollable, package-styled list of IDs. */
export const SheetIngestIdPopover = ({
  label,
  values,
  id,
  ariaLabel,
}: SheetIngestIdPopoverProps): React.JSX.Element => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const rawValues = values ?? (id != null ? [id] : []);
  const ids = rawValues.map(String).map((v) => v.trim()).filter(Boolean);
  const open = Boolean(anchorEl);

  return (
    <>
      <OpsPressable
        aria-label={ariaLabel ?? `${ids.length} ${label.toLowerCase()} IDs`}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={styles.trigger}
        onClick={(event) => setAnchorEl((current) => current ? null : event.currentTarget)}
        type="button"
      >
        <VpnKeyOutlined aria-hidden="true" className={styles.triggerIcon} />
        <OpsText kind="inherit" component="span">{label}</OpsText>
        <OpsText kind="inherit" component="span" className={styles.count}>{ids.length}</OpsText>
      </OpsPressable>
      <Popover
        anchorEl={anchorEl}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        classes={{ paper: styles.popoverPaper }}
        onClose={() => setAnchorEl(null)}
        open={open}
        sx={{ zIndex: 1500 }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
      >
        <section aria-label={`${label} IDs`} className={styles.popover}>
          <header className={styles.popoverHeader}>
            <div>
              <OpsText kind="heading" component="h3">{label} IDs</OpsText>
              <OpsText kind="body" component="p">IDs included in this spreadsheet row</OpsText>
            </div>
            <OpsText kind="inherit" component="span" className={styles.total}>{ids.length} total</OpsText>
          </header>
          {ids.length > 0 ? (
            <div className={styles.values}>
              {ids.map((id, index) => (
                <OpsText kind="inherit" component="span" className={styles.value} key={`${id}-${index}`}>{id}</OpsText>
              ))}
            </div>
          ) : (
            <OpsText kind="body" component="p" className={styles.empty}>No IDs provided.</OpsText>
          )}
        </section>
      </Popover>
    </>
  );
};

export default SheetIngestIdPopover;
