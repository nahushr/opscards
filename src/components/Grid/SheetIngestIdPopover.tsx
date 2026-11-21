import type React from "react";
import { GridIdentifierListCard, GridIdentifierListCell, type GridIdentifierListLabels } from "./GridIdentifierListCell";

/** @deprecated Use GridIdentifierListCell from the Grid module. */
export interface SheetIngestIdPopoverProps {
  labels: GridIdentifierListLabels;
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

/** @deprecated Use GridIdentifierListCard from the Grid module. */
export interface SheetIngestIdCardProps {
  labels: GridIdentifierListLabels;
  /** Heading shown above the identifiers. */
  label: string;
  /** Optional custom card title. */
  title?: string;
  /** Optional supporting text shown below the title. */
  subtitle?: string;
  /** IDs displayed in the card. */
  values?: readonly (string | number)[];
  /** Single ID shorthand. */
  id?: string | number;
  className?: string;
}

/** @deprecated Use GridIdentifierListCard. */
export function SheetIngestIdCard({
  label,
  labels,
  title,
  subtitle,
  values,
  id,
  className,
}: Readonly<SheetIngestIdCardProps>): React.JSX.Element {
  return <GridIdentifierListCard label={label} labels={labels} title={title} subtitle={subtitle} values={values} id={id} className={className} />;
}

/** @deprecated Use GridIdentifierListCell. */
export const SheetIngestIdPopover = ({
  label,
  labels,
  values,
  id,
  defaultOpen = false,
  ariaLabel,
}: SheetIngestIdPopoverProps): React.JSX.Element => {
  return <GridIdentifierListCell label={label} labels={labels} values={values} id={id} defaultOpen={defaultOpen} ariaLabel={ariaLabel} />;
};

export default SheetIngestIdPopover;
