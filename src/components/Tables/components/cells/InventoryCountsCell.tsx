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
  const rowRecord = typeof row === "object" && row !== null ? (row as Record<string, unknown>) : {};
  const record =
    typeof value === "object" && value !== null
      ? (value as Record<string, unknown>)
      : rowRecord.inventory && typeof rowRecord.inventory === "object"
        ? (rowRecord.inventory as Record<string, unknown>)
        : {};
  const counts = {
    products: Number.isFinite(Number(record.products ?? rowRecord.productCount))
      ? Number(record.products ?? rowRecord.productCount)
      : 0,
    packages: Number.isFinite(Number(record.packages ?? rowRecord.packageCount))
      ? Number(record.packages ?? rowRecord.packageCount)
      : 0,
  };
  const productLabel = labels.products ?? "Products";
  const packageLabel = labels.packages ?? "Packages";
  const ariaLabelTemplate = labels.ariaTemplate ?? "Show inventory: {products} {productLabel} and {packages} {packageLabel}";
  const ariaLabel = options?.ariaLabel ?? ariaLabelTemplate
    .replace("{products}", String(counts.products))
    .replace("{productLabel}", productLabel)
    .replace("{packages}", String(counts.packages))
    .replace("{packageLabel}", packageLabel);
  return (
    <GridChip
      kind="dual"
      segments={[
        { label: productLabel, value: counts.products, color: "#2563eb", icon: <Inventory2OutlinedIcon /> },
        { label: packageLabel, value: counts.packages, color: "#7c3aed", icon: <AllInboxOutlinedIcon /> },
      ]}
      aria-label={ariaLabel}
      testId="grid-inventory-count-chip"
      disabled={!options?.onClick}
      onClick={options?.onClick ? (event) => {
        event.stopPropagation();
        options.onClick?.(counts, row as Readonly<Record<string, unknown>>);
      } : undefined}
    />
  );
}
