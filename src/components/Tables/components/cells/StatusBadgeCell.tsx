import { GridChip } from "../../internal";
import type { SuperDataGridBadgeOptions } from "../../types";

interface StatusBadgeCellProps {
  value: unknown;
  options?: SuperDataGridBadgeOptions;
}

/** SuperDataGrid adapter using OpsCards' single configurable GridChip. */
export default function StatusBadgeCell({ value, options = {} }: Readonly<StatusBadgeCellProps>) {
  return (
    <GridChip
      kind="status"
      value={value}
      labels={options.labels}
      colors={options.colors}
      fontColors={options.fontColors}
      icons={options.icons}
      fallbackIcon={options.fallbackIcon}
      fallbackLabel={options.fallbackLabel}
      fallbackColor={options.fallbackColor}
      fallbackFontColor={options.fallbackFontColor}
      color={options.fallbackColor ?? "neutral"}
      testId="grid-status-badge"
    />
  );
}
