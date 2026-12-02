import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import type { OpsBaseComponentProps } from "../../models";
import styles from "../../styles/packaging.module.scss";

export interface ProductPackageAllocationProduct {
  id: string | number;
  title: string;
  quantity: number;
  variantLabel?: string;
  sku?: string;
  imageUrl?: string;
  imageAlt?: string;
}

export interface ProductPackageAllocationBox {
  id: string | number;
  boxNumber: string | number;
  packageName: string;
  locationName?: string;
  dimensions?: string;
  totalWeightKgs?: number;
  totalUnits?: number;
  products: readonly ProductPackageAllocationProduct[];
}

/** All user-visible and accessible copy rendered by the allocation list. */
export interface ProductPackageAllocationLabels {
  title: string;
  emptyState: string;
  boxNumber: string;
  boxAriaLabel: string;
  productsAriaLabel: string;
  unitSingular: string;
  unitPlural: string;
  packageSingular: string;
  packagePlural: string;
  productLineSingular: string;
  productLinePlural: string;
  totalWeight: string;
  weightUnit: string;
  sku: string;
}

export const DEFAULT_PRODUCT_PACKAGE_ALLOCATION_LABELS: ProductPackageAllocationLabels = {
  title: "Package allocations",
  emptyState: "No package allocation available",
  boxNumber: "Box #{boxNumber}",
  boxAriaLabel: "Box {boxNumber}: {packageName}",
  productsAriaLabel: "Products in box {boxNumber}",
  unitSingular: "unit",
  unitPlural: "units",
  packageSingular: "package",
  packagePlural: "packages",
  productLineSingular: "product line",
  productLinePlural: "product lines",
  totalWeight: "{weight} {unit} total",
  weightUnit: "kg",
  sku: "SKU: {sku}",
};

export interface ProductPackageAllocationListProps extends OpsBaseComponentProps {
  packages: readonly ProductPackageAllocationBox[];
  labels?: Partial<ProductPackageAllocationLabels>;
  summary?: string;
  /** Maximum height of each box's independently scrollable product list. */
  productListMaxHeight?: number | string;
}

const interpolate = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

const formatWeight = (weight: number): string => weight.toFixed(2);

export function ProductPackageAllocationList({
  packages,
  labels: labelsInput,
  summary,
  productListMaxHeight = 224,
  className,
  style,
  testId = "product-package-allocation-list",
}: Readonly<ProductPackageAllocationListProps>): JSX.Element {
  const labels: ProductPackageAllocationLabels = {
    ...DEFAULT_PRODUCT_PACKAGE_ALLOCATION_LABELS,
    ...labelsInput,
  };
  return (
    <section
      className={`${styles.root} ${className ?? ""}`.trim()}
      style={style}
      aria-label={labels.title}
      data-testid={testId}
      data-test-id={testId}
    >
      <header className={styles.header}>
        <div className={styles.titleGroup}>
          <Inventory2Outlined aria-hidden="true" />
          <h3>{labels.title}</h3>
        </div>
        {summary != null && <span className={styles.summary}>{summary}</span>}
      </header>

      {packages.length === 0 ? (
        <p className={styles.empty}>{labels.emptyState}</p>
      ) : (
        <div className={styles.grid}>
          {packages.map((box, boxIndex) => {
            const units = box.totalUnits ?? box.products.reduce((total, product) => total + product.quantity, 0);
            const packageTestId = `${testId}-box-${boxIndex + 1}`;
            return (
              <article
                key={box.id}
                className={styles.box}
                aria-label={interpolate(labels.boxAriaLabel, { boxNumber: box.boxNumber, packageName: box.packageName })}
                data-testid={packageTestId}
              >
                <div className={styles.boxHeader}>
                  <div className={styles.packageNameGroup}>
                    <span className={styles.boxNumber}>
                      {interpolate(labels.boxNumber, { boxNumber: box.boxNumber })}
                    </span>
                    <strong className={styles.packageName}>{box.packageName}</strong>
                  </div>
                  <span className={styles.unitCount}>
                    {units} {units === 1 ? labels.unitSingular : labels.unitPlural}
                  </span>
                </div>

                <div className={styles.specs}>
                  {box.locationName && <span>{box.locationName}</span>}
                  {box.dimensions && <span>{box.dimensions}</span>}
                  {box.totalWeightKgs != null && (
                    <span>
                      {interpolate(labels.totalWeight, {
                        weight: formatWeight(box.totalWeightKgs),
                        unit: labels.weightUnit,
                      })}
                    </span>
                  )}
                  <span>
                    {box.products.length} {box.products.length === 1 ? labels.productLineSingular : labels.productLinePlural}
                  </span>
                </div>

                <div className={styles.divider} />

                <ul
                  className={styles.productList}
                  aria-label={interpolate(labels.productsAriaLabel, { boxNumber: box.boxNumber })}
                  tabIndex={0}
                  style={{ maxHeight: productListMaxHeight }}
                  data-testid={`${packageTestId}-products`}
                >
                  {box.products.map(product => (
                    <li className={styles.productRow} key={product.id}>
                      {product.imageUrl ? (
                        <img
                          className={styles.productImage}
                          src={product.imageUrl}
                          alt={product.imageAlt ?? product.title}
                          loading="lazy"
                        />
                      ) : (
                        <span className={styles.productPlaceholder} aria-hidden="true">
                          <Inventory2Outlined />
                        </span>
                      )}
                      <span className={styles.productInfo}>
                        <strong className={styles.productTitle}>{product.title}</strong>
                        {(product.variantLabel || product.sku) && (
                          <span className={styles.productMeta}>
                            {[
                              product.variantLabel,
                              product.sku ? interpolate(labels.sku, { sku: product.sku }) : "",
                            ].filter(Boolean).join(" · ")}
                          </span>
                        )}
                      </span>
                      <span className={styles.productQuantity}>
                        {product.quantity} {product.quantity === 1 ? labels.unitSingular : labels.unitPlural}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default ProductPackageAllocationList;
