import { GridChip } from "../../internal";
import type { SuperDataGridCountChipOptions, SuperDataGridRow } from "../../types";

interface CountChipCellProps {
  value: unknown;
  row: SuperDataGridRow;
  options?: SuperDataGridCountChipOptions;
}

/** SuperDataGrid adapter using OpsCards' count mode on GridChip. */
export default function CountChipCell({ value, row, options = {} }: Readonly<CountChipCellProps>) {
  return (
    <GridChip
      kind="count"
      value={value}
      row={row as Readonly<Record<string, unknown>>}
      countLabel={options.label}
      zeroLabel={options.zeroLabel}
      color={options.color}
      leadingIcon={options.icon}
      aria-label={options.ariaLabel}
      onClick={options.onClick ? (event) => {
        event.stopPropagation();
        options.onClick?.(value, row as Readonly<Record<string, unknown>>);
      } : undefined}
    />
  );
}
