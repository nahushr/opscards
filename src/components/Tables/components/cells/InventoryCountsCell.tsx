import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import { GridChip } from "../../internal";
import type { SuperDataGridInventoryCountsOptions, SuperDataGridRow } from "../../types";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";
import { getInventoryCounts } from "../../utils/commonCellData";
import styles from "../../../../styles/grid.module.scss";

interface InventoryCountsCellProps {
  value: unknown;
  row: SuperDataGridRow;
  options?: SuperDataGridInventoryCountsOptions;
}

/** SuperDataGrid adapter using the dual mode on OpsCards' GridChip. */
export default function InventoryCountsCell({ value, row, options }: Readonly<InventoryCountsCellProps>) {
  const labels = useSuperDataGridLabels().cells.inventoryCounts;
  const resolvedCounts = getInventoryCounts(value, row);
  const counts = {
    products: resolvedCounts.products ?? 0,
    packages: resolvedCounts.packages ?? 0,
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
        { label: productLabel, value: counts.products, color: "#18815b", icon: <Inventory2OutlinedIcon /> },
        { label: packageLabel, value: counts.packages, color: "#7c3aed", icon: <AllInboxOutlinedIcon /> },
      ]}
      className={styles.gridProductItemLocationDualCount}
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
