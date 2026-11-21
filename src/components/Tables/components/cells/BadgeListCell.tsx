import { GridChip } from "../../internal";
import type { SuperDataGridBadgeListOptions, SuperDataGridRow } from "../../types";

interface BadgeListCellProps {
  value: unknown;
  options?: SuperDataGridBadgeListOptions;
  row: SuperDataGridRow;
}

/** SuperDataGrid adapter using OpsCards' list mode on GridChip. */
export default function BadgeListCell({ value, options = {}, row }: Readonly<BadgeListCellProps>) {
  return (
    <GridChip
      kind="list"
      value={value}
      row={row as Readonly<Record<string, unknown>>}
      labelField={options.labelField}
      titleField={options.titleField}
      maxItems={options.maxItems}
      color={options.color}
      onItemClick={options.onItemClick}
    />
  );
}
