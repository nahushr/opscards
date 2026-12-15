import { ProductStockLocationList, type ProductStockLocation } from "../../../FulfillmentCenters/ProductStockLocationList";
import type { SuperDataGridPackageLocationsOptions } from "../../types";
import styles from "../../styles/predefined-cells.module.css";

interface PackagePickupLocationsCellProps {
  value: unknown;
  options?: SuperDataGridPackageLocationsOptions;
}

function readLocations(value: unknown): ProductStockLocation[] {
  const record = value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
  const locations = Array.isArray(value) ? value : Array.isArray(record?.locations) ? record.locations : [];

  return locations.flatMap((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const location = item as Record<string, unknown>;
    const name = typeof location.name === "string" ? location.name : "";
    if (!name) return [];
    const rawProductCount = location.productCount ?? location.productQuantity;
    const productCount = rawProductCount == null ? null : Number(rawProductCount);
    const rawPackageCount = location.packageCount ?? location.packageQuantity ?? location.packages ?? location.quantity;
    const packageQuantity = rawPackageCount == null ? null : Number(rawPackageCount);

    return [{
      id: typeof location.id === "string" || typeof location.id === "number" ? location.id : index,
      name,
      quantity: productCount != null && Number.isFinite(productCount) ? productCount : null,
      productCount: productCount != null && Number.isFinite(productCount) ? productCount : null,
      packageCount: packageQuantity != null && Number.isFinite(packageQuantity) ? packageQuantity : null,
      packageQuantity: packageQuantity != null && Number.isFinite(packageQuantity) ? packageQuantity : null,
    }];
  });
}

/** Scrollable package inventory list with dual product/package location counts when available. */
export default function PackagePickupLocationsCell({ value, options }: Readonly<PackagePickupLocationsCellProps>): JSX.Element | null {
  if (!options) return null;
  const locations = readLocations(value);

  return (
    <div className={styles.packageLocationsCell}>
      <ProductStockLocationList
        locations={locations}
        labels={options.labels}
        inventoryDialog={options.inventoryDialog}
        showTitle
        showSummary
        showQuantity
        chipColor={options.chipColor}
        maxHeight={options.maxHeight ?? 176}
        disabledBgCard
        testId="package-grid-pickup-locations"
      />
    </div>
  );
}
