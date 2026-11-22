import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import ScaleOutlinedIcon from "@mui/icons-material/ScaleOutlined";
import type { SuperDataGridRow } from "../../types";
import PackagePriceCell from "./PackagePriceCell";
import PackageWeightCell from "./PackageWeightCell";
import PackageCapacityCell from "./PackageCapacityCell";
import styles from "../../styles/predefined-cells.module.css";
import type { GridPackageDetailsCellLabels } from "../../../Grid/GridPackageDetailsCell";

interface PackageMetricsCellProps {
  row: SuperDataGridRow;
  labels?: GridPackageDetailsCellLabels;
}

/** Displays package weight, price, and unit capacity with shared grid cells. */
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
          <PackageWeightCell row={row} field="maxWeight" className={styles.packageMetricValue} />
        </div>
      )}
      {labels?.pricePerUnit && (
        <div className={styles.packageMetric}>
          <span className={styles.packageMetricLabel}>
            <PaymentsOutlinedIcon aria-hidden="true" />
            {labels.pricePerUnit}
          </span>
          <PackagePriceCell row={row} field="pricePerUnit" className={styles.packageMetricCurrency} />
        </div>
      )}
      {labels?.capacity && (
        <div className={styles.packageMetric}>
          <span className={styles.packageMetricLabel}>
            <AllInboxOutlinedIcon aria-hidden="true" />
            {labels.capacity}
          </span>
          <PackageCapacityCell row={row} unitFallback={labels.capacityUnit} className={styles.packageMetricValue} />
        </div>
      )}
    </div>
  );
}
