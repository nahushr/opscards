import type { SuperDataGridRow } from "../../types";
import { formatOpsNumber } from "../../../../utils/formatters";
import styles from "../../styles/predefined-cells.module.css";

interface PackageCapacityCellProps {
  row: SuperDataGridRow;
  unitFallback?: string;
  className?: string;
}

/** Shows how many units the package can hold, using the row's declared unit. */
export default function PackageCapacityCell({ row, unitFallback, className }: Readonly<PackageCapacityCellProps>) {
  const record = row as Record<string, unknown>;
  const nested = record._package;
  const packageRecord = nested && typeof nested === "object" && !Array.isArray(nested)
    ? nested as Record<string, unknown>
    : record;
  const value = record.capacity ?? packageRecord.capacity;
  const numeric = value == null ? Number.NaN : Number(value);

  if (!Number.isFinite(numeric)) return <span className={styles.emptyValue} />;

  const unit = record.capacityUnit ?? packageRecord.capacityUnit ?? unitFallback;
  return (
    <span className={`${styles.packageCapacityValue} ${className ?? ""}`.trim()}>
      {formatOpsNumber(numeric)}{unit ? <span className={styles.packageWeightUnit}> {String(unit)}</span> : null}
    </span>
  );
}
