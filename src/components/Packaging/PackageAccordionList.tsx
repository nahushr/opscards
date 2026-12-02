import React, { useState } from "react";
import { OpsText } from "../Primitives/typography";
import { GridChip } from "../Grid/GridChip";

export interface PackageAccordionProductItem {
  productId?: string | number;
  productVariantId?: string | number;
  productTitle?: string;
  productName?: string;
  title?: string;
  name?: string;
  variantTitle?: string;
  variantLabel?: string;
  variant?: string;
  sizeLabel?: string;
  sku?: string;
  quantity?: number;
  allocatedQuantity?: number;
  price?: number;
  unitPrice?: number;
  product?: {
    productId?: string | number;
    title?: string;
    name?: string;
  };
  variantDetails?: {
    productVariantId?: string | number;
    sizeLabel?: string;
    title?: string;
    colorLabel?: string;
  };
}

export interface PackageAccordionBoxInfo {
  packageId?: string | number;
  packageName?: string;
  name?: string;
  packageType?: string;
  type?: string;
  length?: number | string;
  breadth?: number | string;
  width?: number | string;
  height?: number | string;
  maxWeight?: number | string;
  pricePerUnit?: number;
  cost?: number;
  sku?: string;
  barcode?: string;
}

export interface PackageAccordionItem {
  id?: string | number;
  packageId?: string | number;
  packageName?: string;
  name?: string;
  packageType?: string;
  type?: string;
  packageInfo?: PackageAccordionBoxInfo;
  quantityUsed?: number;
  boxCount?: number;
  quantity?: number;
  totalCost?: number;
  packagingCost?: number;
  pricePerUnit?: number;
  cost?: number;
  totalWeightKgs?: number;
  packedWeight?: number | string;
  weightLimit?: number | string;
  dimensions?: string;
  totalUnits?: number;
  productDetails?: readonly {
    productId?: string | number;
    productVariantId?: string | number;
    quantity: number;
  }[];
  products?: readonly (PackageAccordionProductItem | {
    productId?: string | number;
    productVariantId?: string | number;
    quantity?: number;
    allocatedQuantity?: number;
    product?: { productId?: string | number; title?: string; name?: string };
    variant?: { productVariantId?: string | number; sizeLabel?: string; title?: string; colorLabel?: string };
  })[];
  [key: string]: unknown;
}

export interface PackageAccordionLabels {
  dimensions: string;
  weightLimit: string;
  packedWeight: string;
  packaging: string;
  productHeader: string;
  variantHeader: string;
  quantityHeader: string;
  boxSingular: string;
  boxPlural: string;
  unitSingular: string;
  unitPlural: string;
  dimensionUnit: string;
  weightUnit: string;
  emptyState: string;
  defaultVariant: string;
  productIdTemplate: string;
  packageContentsUnavailable: string;
}

export const defaultPackageAccordionLabels: PackageAccordionLabels = {
  dimensions: "Dimensions",
  weightLimit: "Weight limit",
  packedWeight: "Packed weight",
  packaging: "Packaging",
  productHeader: "PRODUCT",
  variantHeader: "VARIANT",
  quantityHeader: "QTY",
  boxSingular: "box",
  boxPlural: "boxes",
  unitSingular: "unit",
  unitPlural: "units",
  dimensionUnit: "cm",
  weightUnit: "kg",
  emptyState: "No package allocation available",
  defaultVariant: "Default",
  productIdTemplate: "Product #{id}",
  packageContentsUnavailable: "Package contents unavailable",
};

export interface PackageAccordionListProps {
  /** Array of packages to display (Primary input) */
  packages?: readonly PackageAccordionItem[];
  /** Alias for packages array */
  items?: readonly PackageAccordionItem[];
  /** Currency code or symbol, e.g. "USD" (default: "USD") */
  currency?: string;
  /** Locale for formatting numbers and currencies (default: "en-US") */
  locale?: string;
  /** Custom label overrides */
  labels?: Partial<PackageAccordionLabels>;
  /** Optional lookup list of products for resolving IDs (e.g. shipment.products) */
  productsLookup?: readonly any[];
  /**
   * Expansion control:
   * - boolean: true opens all packages, false closes all
   * - number: index of package to open (e.g. 0 opens first package)
   * - string: id of package to open
   * - array: list of indices or IDs to open
   */
  defaultExpanded?: boolean | number | string | readonly (number | string)[];
  /** Whether expanding one item automatically closes others */
  accordionMode?: boolean;
  /** Custom CSS class for the container */
  className?: string;
  /** Custom inline styles */
  style?: React.CSSProperties;
  /** Custom test ID */
  testId?: string;
  /** Callback fired when an item is expanded or collapsed */
  onToggle?: (item: PackageAccordionItem, index: number, isOpen: boolean) => void;
}

const interpolate = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (_match, key: string) => String(values[key] ?? ""));

const formatMoney = (amount: number, currency: string = "USD", locale: string = "en-US"): string => {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return `${currency === "USD" ? "$" : `${currency} `}${amount.toFixed(2)}`;
  }
};

const getBoxDimensions = (
  box: PackageAccordionItem,
  unit: string,
): string | undefined => {
  if (box.dimensions) return box.dimensions;
  const info = box.packageInfo;
  if (!info) return undefined;
  const length = info.length;
  const breadth = info.breadth ?? info.width;
  const height = info.height;
  if (length == null || breadth == null || height == null) return undefined;
  return `${length} × ${breadth} × ${height} ${unit}`;
};

interface ResolvedProductLine {
  key: string;
  productId?: string | number;
  productVariantId?: string | number;
  title: string;
  variant: string;
  sku?: string;
  subtitle: string;
  imageUrl?: string;
  quantity: number;
}

const buildSubtitle = (variantStr?: string, colorStr?: string, skuStr?: string): string => {
  const parts: string[] = [];
  if (variantStr && variantStr !== "Default") {
    const subParts = variantStr.split(/\s*[\/|·]\s*/).filter(Boolean);
    parts.push(...subParts);
  }
  if (colorStr && !parts.some((p) => p.toLowerCase() === colorStr.toLowerCase())) {
    parts.push(colorStr);
  }
  const cleanParts = parts.filter(Boolean);
  const variantPart = cleanParts.length > 0 ? cleanParts.join(" · ") : "";
  if (skuStr) {
    const cleanSku = skuStr.startsWith("SKU:") ? skuStr : `SKU: ${skuStr}`;
    return variantPart ? `${variantPart} · ${cleanSku}` : cleanSku;
  }
  return variantPart;
};

const resolveProductLines = (
  box: PackageAccordionItem,
  productsLookup: readonly any[] | undefined,
  labels: PackageAccordionLabels,
): ResolvedProductLine[] => {
  // If box.productDetails is present (as in FulfillmentShipment)
  if (Array.isArray(box.productDetails) && box.productDetails.length > 0) {
    return box.productDetails.map((detail, lineIndex) => {
      const match = productsLookup?.find((item) => {
        const itemProdId = item.productId ?? item.product?.productId;
        const itemVarId = item.productVariantId ?? item.variant?.productVariantId ?? item.product?.productVariantId;
        const idMatches = itemProdId === detail.productId;
        const varMatches = detail.productVariantId == null || itemVarId === detail.productVariantId;
        return idMatches && varMatches;
      });

      const title =
        match?.product?.title ||
        match?.product?.name ||
        match?.title ||
        match?.name ||
        interpolate(labels.productIdTemplate, { id: detail.productId ?? lineIndex + 1 });

      const variant =
        match?.variant?.sizeLabel ||
        match?.variant?.title ||
        match?.variantLabel ||
        match?.variant ||
        match?.sizeLabel ||
        labels.defaultVariant;

      const colorLabel = match?.variant?.colorLabel || match?.colorLabel;
      const sku = match?.variant?.sku || match?.sku || (detail as any).sku;

      const imageUrl =
        match?.product?.mainImageUrl ||
        match?.product?.image ||
        match?.product?.imageUrl ||
        match?.mainImageUrl ||
        match?.imageUrl ||
        match?.image;

      const subtitle = buildSubtitle(variant, colorLabel, sku);

      return {
        key: `${detail.productId ?? "prod"}-${detail.productVariantId ?? "var"}-${lineIndex}`,
        productId: detail.productId,
        productVariantId: detail.productVariantId,
        title,
        variant,
        sku,
        subtitle,
        imageUrl,
        quantity: detail.quantity,
      };
    });
  }

  // If box.products is present
  if (Array.isArray(box.products) && box.products.length > 0) {
    return box.products.map((entry: any, lineIndex) => {
      // Check if entry has nested detail and product (e.g. from a mapped structure)
      const detail = entry.detail ?? entry;
      const product = entry.product;
      const variant = entry.variant ?? entry.variantDetails;

      const title =
        product?.title ||
        product?.name ||
        entry.productTitle ||
        entry.productName ||
        entry.title ||
        entry.name ||
        interpolate(labels.productIdTemplate, { id: detail.productId ?? lineIndex + 1 });

      const variantLabel =
        variant?.sizeLabel ||
        variant?.title ||
        entry.variantTitle ||
        entry.variantLabel ||
        entry.variant ||
        entry.sizeLabel ||
        labels.defaultVariant;

      const colorLabel = variant?.colorLabel || entry.colorLabel;
      const sku = variant?.sku || entry.sku || detail.sku || entry.productSku;

      const imageUrl =
        product?.mainImageUrl ||
        product?.image ||
        product?.imageUrl ||
        entry.mainImageUrl ||
        entry.imageUrl ||
        entry.image;

      const subtitle = buildSubtitle(variantLabel, colorLabel, sku);
      const quantity = Number(detail.quantity ?? entry.quantity ?? entry.allocatedQuantity ?? 0);

      return {
        key: `${detail.productId ?? "prod"}-${detail.productVariantId ?? "var"}-${lineIndex}`,
        productId: detail.productId,
        productVariantId: detail.productVariantId,
        title,
        variant: variantLabel,
        sku,
        subtitle,
        imageUrl,
        quantity,
      };
    });
  }

  return [];
};

export function PackageAccordionList({
  packages: packagesInput,
  items: itemsInput,
  currency = "USD",
  locale = "en-US",
  labels: labelsInput,
  productsLookup,
  defaultExpanded,
  accordionMode = false,
  className = "",
  style,
  testId = "package-accordion-list",
  onToggle,
}: PackageAccordionListProps): JSX.Element {
  const packages = packagesInput ?? itemsInput ?? [];
  const labels: PackageAccordionLabels = {
    ...defaultPackageAccordionLabels,
    ...labelsInput,
  };

  const initialOpenSet = React.useMemo(() => {
    const set = new Set<number>();
    if (defaultExpanded === true) {
      packages.forEach((_, idx) => set.add(idx));
    } else if (typeof defaultExpanded === "number") {
      if (defaultExpanded >= 0 && defaultExpanded < packages.length) {
        set.add(defaultExpanded);
      }
    } else if (typeof defaultExpanded === "string") {
      const foundIdx = packages.findIndex(
        (p, idx) => String(p.id ?? p.packageId ?? idx) === defaultExpanded,
      );
      if (foundIdx !== -1) set.add(foundIdx);
    } else if (Array.isArray(defaultExpanded)) {
      defaultExpanded.forEach((key) => {
        if (typeof key === "number" && key >= 0 && key < packages.length) {
          set.add(key);
        } else if (typeof key === "string") {
          const idx = packages.findIndex(
            (p, i) => String(p.id ?? p.packageId ?? i) === key,
          );
          if (idx !== -1) set.add(idx);
        }
      });
    }
    return set;
  }, [defaultExpanded, packages]);

  const [openSet, setOpenSet] = useState<Set<number>>(initialOpenSet);

  const handleToggle = (box: PackageAccordionItem, index: number, event: React.SyntheticEvent) => {
    // Intercept summary toggle to control state cleanly
    event.preventDefault();
    const isCurrentlyOpen = openSet.has(index);
    const nextOpen = !isCurrentlyOpen;

    setOpenSet((prev) => {
      const next = new Set(accordionMode ? [] : prev);
      if (nextOpen) {
        next.add(index);
      } else {
        next.delete(index);
      }
      return next;
    });

    onToggle?.(box, index, nextOpen);
  };

  if (packages.length === 0) {
    return (
      <div className={`ops-shipment-package-list ${className}`.trim()} style={style} data-testid={testId} data-test-id={testId}>
        <OpsText kind="body" component="p" className="ops-shipment-empty">
          {labels.emptyState}
        </OpsText>
      </div>
    );
  }

  return (
    <div
      className={`ops-shipment-package-list ${className}`.trim()}
      style={style}
      data-testid={testId}
      data-test-id={testId}
    >
      {packages.map((box, boxIndex) => {
        const info = box.packageInfo;
        const packageName =
          box.packageName || box.name || info?.packageName || info?.name || "Package";
        const packageType =
          box.packageType || box.type || info?.packageType || info?.type;
        const boxCount =
          box.quantityUsed ?? box.boxCount ?? box.quantity ?? 1;
        const boxCost =
          box.totalCost ??
          box.packagingCost ??
          box.cost ??
          ((box.pricePerUnit ?? info?.pricePerUnit ?? 0) * boxCount);
        const resolvedLines = resolveProductLines(box, productsLookup, labels);
        const packedUnits =
          box.totalUnits ??
          resolvedLines.reduce((sum, line) => sum + line.quantity, 0);
        const dimensionsStr = getBoxDimensions(box, labels.dimensionUnit);
        const weightLimitStr =
          box.weightLimit != null
            ? `${box.weightLimit}${typeof box.weightLimit === "number" ? ` ${labels.weightUnit}` : ""}`
            : info?.maxWeight != null
              ? `${info.maxWeight} ${labels.weightUnit}`
              : undefined;
        const packedWeightStr =
          box.packedWeight != null
            ? `${box.packedWeight}${typeof box.packedWeight === "number" ? ` ${labels.weightUnit}` : ""}`
            : box.totalWeightKgs != null
              ? `${box.totalWeightKgs} ${labels.weightUnit}`
              : undefined;

        const isOpen = openSet.has(boxIndex);
        const itemKey = String(box.id ?? box.packageId ?? info?.packageId ?? boxIndex);

        return (
          <details
            key={itemKey}
            className="ops-shipment-package"
            open={isOpen}
            data-testid={`${testId}-item-${boxIndex}`}
          >
            <summary onClick={(e) => handleToggle(box, boxIndex, e)}>
              <span className="ops-shipment-package__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
                  <path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12v9" />
                </svg>
              </span>
              <span className="ops-shipment-package__main">
                <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
                  {packageName}
                </OpsText>
                <span className="ops-shipment-package__meta">
                  {packageType && (
                    <GridChip
                      label={packageType}
                      tone={/fragile/i.test(packageType) ? "rose" : "slate"}
                      variant="soft"
                      size="small"
                      title={packageType}
                    />
                  )}
                  <OpsText kind="caption" component="small">
                    {boxCount.toLocaleString()} {boxCount === 1 ? labels.boxSingular : labels.boxPlural}
                  </OpsText>
                </span>
              </span>
              <span className="ops-shipment-package__totals">
                <b>{formatMoney(boxCost, currency, locale)}</b>
                <OpsText kind="caption" component="small">
                  {packedUnits.toLocaleString()} {packedUnits === 1 ? labels.unitSingular : labels.unitPlural}
                </OpsText>
              </span>
              <svg className="ops-shipment-chevron" viewBox="0 0 20 20" aria-hidden="true">
                <path d="m5 7.5 5 5 5-5" />
              </svg>
            </summary>
            <div className="ops-shipment-package__content">
              <div className="ops-shipment-package__facts">
                <div className="ops-shipment-package__fact">
                  <span className="ops-shipment-package__fact-label">{labels.dimensions}</span>
                  <strong className="ops-shipment-package__fact-value">{dimensionsStr || "—"}</strong>
                </div>
                <div className="ops-shipment-package__fact">
                  <span className="ops-shipment-package__fact-label">{labels.weightLimit}</span>
                  <strong className="ops-shipment-package__fact-value">{weightLimitStr || "—"}</strong>
                </div>
                <div className="ops-shipment-package__fact">
                  <span className="ops-shipment-package__fact-label">{labels.packedWeight}</span>
                  <strong className="ops-shipment-package__fact-value">{packedWeightStr || "—"}</strong>
                </div>
                <div className="ops-shipment-package__fact">
                  <span className="ops-shipment-package__fact-label">{labels.packaging}</span>
                  <strong className="ops-shipment-package__fact-value">{formatMoney(boxCost, currency, locale)}</strong>
                </div>
              </div>
              <div className="ops-shipment-package__products">
                {resolvedLines.length > 0 ? (
                  resolvedLines.map((line) => (
                    <div key={line.key} className="ops-shipment-package__product-item">
                      <div className="ops-shipment-package__product-info">
                        {line.imageUrl ? (
                          <img
                            src={line.imageUrl}
                            alt={line.title}
                            className="ops-shipment-package__product-thumb"
                            loading="lazy"
                          />
                        ) : (
                          <span className="ops-shipment-package__product-thumb-placeholder" aria-hidden="true">
                            <svg viewBox="0 0 24 24">
                              <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12v9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </span>
                        )}
                        <div className="ops-shipment-package__product-details">
                          <span className="ops-shipment-package__product-title" title={line.title}>
                            {line.title}
                          </span>
                          {line.subtitle && (
                            <span className="ops-shipment-package__product-sub" title={line.subtitle}>
                              {line.subtitle}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="ops-shipment-package__product-qty">
                        {line.quantity.toLocaleString()} {line.quantity === 1 ? labels.unitSingular : labels.unitPlural}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="ops-shipment-package__empty-products">
                    {labels.packageContentsUnavailable}
                  </div>
                )}
              </div>
            </div>
          </details>
        );
      })}
    </div>
  );
}

export { PackageAccordionList as PackageAccordion, PackageAccordionList as PackageShipmentAccordion };
