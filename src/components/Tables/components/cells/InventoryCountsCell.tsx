import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import { GridChip } from "../../internal";
import type { SuperDataGridInventoryCountsOptions, SuperDataGridRow } from "../../types";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";

interface InventoryCountsCellProps {
  value: unknown;
  row: SuperDataGridRow;
  options?: SuperDataGridInventoryCountsOptions;
}

/** SuperDataGrid adapter using the dual mode on OpsCards' GridChip. */
export default function InventoryCountsCell({ value, row, options }: Readonly<InventoryCountsCellProps>) {
  const labels = useSuperDataGridLabels().cells.inventoryCounts;
  const record = typeof value === "object" && value !== null
    ? value as Record<string, unknown>
    : {};
  const counts = {
    products: Number.isFinite(Number(record.products)) ? Number(record.products) : 0,
    packages: Number.isFinite(Number(record.packages)) ? Number(record.packages) : 0,
  };
  return (
    <GridChip
      kind="dual"
      segments={[
        { label: labels.products, value: counts.products, color: "#2563eb", icon: <Inventory2OutlinedIcon /> },
        { label: labels.packages, value: counts.packages, color: "#7c3aed", icon: <AllInboxOutlinedIcon /> },
      ]}
      aria-label={options?.ariaLabel ?? labels.ariaTemplate
        .replace("{products}", String(counts.products))
        .replace("{productLabel}", labels.products)
        .replace("{packages}", String(counts.packages))
        .replace("{packageLabel}", labels.packages)}
      testId="grid-inventory-count-chip"
      disabled={!options?.onClick}
      onClick={options?.onClick ? (event) => {
        event.stopPropagation();
        options.onClick?.(counts, row as Readonly<Record<string, unknown>>);
      } : undefined}
    />
  );
}
