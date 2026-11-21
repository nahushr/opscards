import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import ScaleOutlinedIcon from "@mui/icons-material/ScaleOutlined";
import type { SuperDataGridRow } from "../../types";
import PackagePriceCell from "./PackagePriceCell";
import PackageWeightCell from "./PackageWeightCell";
import styles from "../../styles/predefined-cells.module.css";
import type { GridPackageDetailsCellLabels } from "../../../Grid/GridPackageDetailsCell";

interface PackageMetricsCellProps {
  row: SuperDataGridRow;
  labels?: GridPackageDetailsCellLabels;
}

/** Displays max weight and per-unit price together using shared package cells. */
export default function PackageMetricsCell({
  row,
  labels,
}: Readonly<PackageMetricsCellProps>) {
  return (
    <div className={styles.packageMetrics}>
      {labels?.maxWeight && (
        <div className={styles.packageMetric}>
          <span className={styles.packageMetricLabel}>
            <ScaleOutlinedIcon aria-hidden="true" />
            {labels.maxWeight}
          </span>
          <PackageWeightCell row={row} field="maxWeight" />
        </div>
      )}
      {labels?.pricePerUnit && (
        <div className={styles.packageMetric}>
          <span className={styles.packageMetricLabel}>
            <PaymentsOutlinedIcon aria-hidden="true" />
            {labels.pricePerUnit}
          </span>
          <PackagePriceCell row={row} field="pricePerUnit" />
        </div>
      )}
    </div>
  );
}
