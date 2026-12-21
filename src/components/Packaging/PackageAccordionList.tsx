import React, { useState } from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ScaleOutlinedIcon from "@mui/icons-material/ScaleOutlined";
import StraightenOutlinedIcon from "@mui/icons-material/StraightenOutlined";
import { OpsText } from "../Primitives/typography";
import { GridChip } from "../Grid/GridChip";
import { ProductImageGallery, type ProductGalleryImageSource } from "../Products/ProductImageGallery";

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
  colorLabel?: string;
  color?: string;
  packagingType?: string;
  packageType?: string;
  packagingLabel?: string;
  sku?: string;
  upc?: string;
  length?: number | string;
  breadth?: number | string;
  width?: number | string;
  height?: number | string;
  weightKgs?: number | string;
  weight?: number | string;
  images?: ProductGalleryImageSource;
  imageUrl?: string;
  mainImageUrl?: string;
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
  images?: ProductGalleryImageSource;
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
  images?: ProductGalleryImageSource;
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

/** Reusable data shape for one carton and its packed product lines. */
export type PackageAccordionListData = PackageAccordionItem;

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

export type PackageAccordionListLabels = PackageAccordionLabels;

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
  /** Hide the outer white background card frame. */
  disabledBgCard?: boolean;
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

const weightInKilograms = (weight: unknown): number | undefined => {
  if (typeof weight === "number") return Number.isFinite(weight) && weight >= 0 ? weight : undefined;
  if (typeof weight !== "string") return undefined;

  const match = weight.trim().match(/^([\d.]+)\s*(kg|kgs|kilograms?|g|grams?|lb|lbs|pounds?)?$/iu);
  if (!match) return undefined;

  const amount = Number(match[1]);
  if (!Number.isFinite(amount)) return undefined;
  const unit = match[2]?.toLowerCase();
  if (unit === "g" || unit?.startsWith("gram")) return amount / 1000;
  if (unit === "lb" || unit === "lbs" || unit?.startsWith("pound")) return amount * 0.45359237;
  return amount;
};

const formatWeight = (weight: number, locale: string, unit: string): string =>
  `${new Intl.NumberFormat(locale, { maximumFractionDigits: 3 }).format(weight)} ${unit}`;

interface ResolvedProductLine {
  key: string;
  productId?: string | number;
  productVariantId?: string | number;
  title: string;
  variant: string;
  colorLabel?: string;
  color?: string;
  packagingType?: string;
  sku?: string;
  upc?: string;
  dimensions?: string;
  weight?: string;
  unitWeightKgs?: number;
  subtitle: string;
  images?: ProductGalleryImageSource;
  imageUrl?: string;
  quantity: number;
}

const buildSubtitle = (
  variantStr?: string,
  colorStr?: string,
  packagingTypeStr?: string,
): string => {
  const parts: string[] = [];
  if (variantStr && variantStr !== "Default") {
    const subParts = variantStr.split(/\s*[\/|·]\s*/).filter(Boolean);
    parts.push(...subParts);
  }
  if (colorStr && !parts.some((p) => p.toLowerCase() === colorStr.toLowerCase())) {
    parts.push(colorStr);
  }
  if (packagingTypeStr && !parts.some((p) => p.toLowerCase() === packagingTypeStr.toLowerCase())) {
    parts.push(packagingTypeStr);
  }
  return parts.filter(Boolean).join(" · ");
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
      const color = match?.variant?.color || match?.color;
      const packagingType =
        match?.variant?.packagingType ||
        match?.variant?.packageType ||
        match?.variant?.packagingLabel ||
        match?.packagingType ||
        match?.packageType;
      const sku = match?.variant?.sku || match?.sku || (detail as any).sku;
      const upc = match?.variant?.upc || match?.upc || (detail as any).upc;
      const dimL = match?.variant?.length ?? match?.length;
      const dimB = match?.variant?.breadth ?? match?.variant?.width ?? match?.breadth ?? match?.width;
      const dimH = match?.variant?.height ?? match?.height;
      const dimensions =
        dimL != null && dimB != null && dimH != null
          ? `${dimL} × ${dimB} × ${dimH} ${labels.dimensionUnit}`
          : undefined;
      const rawWeight = match?.variant?.weightKgs ?? match?.variant?.weight ?? match?.weightKgs ?? match?.weight;
      const unitWeightKgs = weightInKilograms(rawWeight);
      const weight =
        rawWeight != null
          ? `${rawWeight}${typeof rawWeight === "number" ? ` ${labels.weightUnit}` : ""}`
          : undefined;

      const imageUrl =
        match?.product?.mainImageUrl ||
        match?.product?.image ||
        match?.product?.imageUrl ||
        match?.mainImageUrl ||
        match?.imageUrl ||
        match?.image;
      const images: ProductGalleryImageSource | undefined =
        match?.variant?.images ||
        match?.product?.images ||
        match?.images ||
        (imageUrl ? [imageUrl] : undefined);

      const subtitle = buildSubtitle(variant, colorLabel, packagingType);

      return {
        key: `${detail.productId ?? "prod"}-${detail.productVariantId ?? "var"}-${lineIndex}`,
        productId: detail.productId,
        productVariantId: detail.productVariantId,
        title,
        variant,
        colorLabel,
        color,
        packagingType,
        sku,
        upc,
        dimensions,
        weight,
        unitWeightKgs,
        subtitle,
        images,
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
      const color = variant?.color || entry.color;
      const packagingType =
        variant?.packagingType ||
        variant?.packageType ||
        variant?.packagingLabel ||
        entry.packagingType ||
        entry.packageType ||
        entry.packagingLabel;
      const sku = variant?.sku || entry.sku || detail.sku || entry.productSku;
      const upc = variant?.upc || entry.upc || detail.upc;
      const dimL = variant?.length ?? entry.length;
      const dimB = variant?.breadth ?? variant?.width ?? entry.breadth ?? entry.width;
      const dimH = variant?.height ?? entry.height;
      const dimensions =
        dimL != null && dimB != null && dimH != null
          ? `${dimL} × ${dimB} × ${dimH} ${labels.dimensionUnit}`
          : undefined;
      const rawWeight = variant?.weightKgs ?? variant?.weight ?? entry.weightKgs ?? entry.weight;
      const unitWeightKgs = weightInKilograms(rawWeight);
      const weight =
        rawWeight != null
          ? `${rawWeight}${typeof rawWeight === "number" ? ` ${labels.weightUnit}` : ""}`
          : undefined;

      const imageUrl =
        product?.mainImageUrl ||
        product?.image ||
        product?.imageUrl ||
        entry.mainImageUrl ||
        entry.imageUrl ||
        entry.image;
      const images: ProductGalleryImageSource | undefined =
        variant?.images ||
        product?.images ||
        entry.images ||
        (imageUrl ? [imageUrl] : undefined);

      const subtitle = buildSubtitle(variantLabel, colorLabel, packagingType);
      const quantity = Number(detail.quantity ?? entry.quantity ?? entry.allocatedQuantity ?? 0);

      return {
        key: `${detail.productId ?? "prod"}-${detail.productVariantId ?? "var"}-${lineIndex}`,
        productId: detail.productId,
        productVariantId: detail.productVariantId,
        title,
        variant: variantLabel,
        colorLabel,
        color,
        packagingType,
        sku,
        upc,
        dimensions,
        weight,
        unitWeightKgs,
        subtitle,
        images,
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
  disabledBgCard = false,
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
      style={disabledBgCard ? { background: "transparent", border: "none", boxShadow: "none", ...style } : style}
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
        const calculatedPackedWeight = resolvedLines.length > 0 && resolvedLines.every((line) => line.unitWeightKgs != null)
          ? resolvedLines.reduce((sum, line) => sum + line.quantity * (line.unitWeightKgs ?? 0), 0)
          : undefined;
        const dimensionsStr = getBoxDimensions(box, labels.dimensionUnit);
        const weightLimitStr =
          box.weightLimit != null
            ? `${box.weightLimit}${typeof box.weightLimit === "number" ? ` ${labels.weightUnit}` : ""}`
            : info?.maxWeight != null
              ? `${info.maxWeight} ${labels.weightUnit}`
              : undefined;
        const packedWeightStr =
          calculatedPackedWeight != null
            ? formatWeight(calculatedPackedWeight, locale, labels.weightUnit)
            : box.packedWeight != null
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
              {(box.images ?? info?.images) ? (
                <ProductImageGallery
                  displayMode="thumbnail"
                  size={44}
                  images={box.images ?? info?.images}
                  title={packageName}
                  showImageCounter={false}
                  variantModalType="tabs"
                  testId={`${testId}-package-gallery-${boxIndex}`}
                />
              ) : (
                <span className="ops-shipment-package__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
                    <path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12v9" />
                  </svg>
                </span>
              )}
              <span className="ops-shipment-package__main">
                <OpsText
                  kind="body"
                  component="strong"
                  sx={{ fontWeight: 700 }}
                  data-testid={`${testId}-package-${boxIndex}-title`}
                  data-test-id={`${testId}-package-${boxIndex}-title`}
                >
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
                      testId={`${testId}-package-${boxIndex}-type`}
                    />
                  )}
                  <OpsText
                    kind="caption"
                    component="small"
                    data-testid={`${testId}-package-${boxIndex}-box-count`}
                    data-test-id={`${testId}-package-${boxIndex}-box-count`}
                  >
                    {boxCount.toLocaleString()} {boxCount === 1 ? labels.boxSingular : labels.boxPlural}
                  </OpsText>
                </span>
              </span>
              <span className="ops-shipment-package__totals">
                <b
                  data-testid={`${testId}-package-${boxIndex}-cost`}
                  data-test-id={`${testId}-package-${boxIndex}-cost`}
                >
                  {formatMoney(boxCost, currency, locale)}
                </b>
                <OpsText
                  kind="caption"
                  component="small"
                  data-testid={`${testId}-package-${boxIndex}-units`}
                  data-test-id={`${testId}-package-${boxIndex}-units`}
                >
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
                  <span
                    className="ops-shipment-package__fact-label"
                    data-testid={`${testId}-package-${boxIndex}-dimensions-label`}
                    data-test-id={`${testId}-package-${boxIndex}-dimensions-label`}
                  >
                    <span className="ops-shipment-package__fact-icon" aria-hidden="true"><StraightenOutlinedIcon fontSize="small" /></span>
                    {labels.dimensions}
                  </span>
                  <strong
                    className="ops-shipment-package__fact-value"
                    data-testid={`${testId}-package-${boxIndex}-dimensions-value`}
                    data-test-id={`${testId}-package-${boxIndex}-dimensions-value`}
                  >
                    {dimensionsStr || "—"}
                  </strong>
                </div>
                <div className="ops-shipment-package__fact">
                  <span
                    className="ops-shipment-package__fact-label"
                    data-testid={`${testId}-package-${boxIndex}-weight-limit-label`}
                    data-test-id={`${testId}-package-${boxIndex}-weight-limit-label`}
                  >
                    <span className="ops-shipment-package__fact-icon" aria-hidden="true"><ScaleOutlinedIcon fontSize="small" /></span>
                    {labels.weightLimit}
                  </span>
                  <strong
                    className="ops-shipment-package__fact-value"
                    data-testid={`${testId}-package-${boxIndex}-weight-limit-value`}
                    data-test-id={`${testId}-package-${boxIndex}-weight-limit-value`}
                  >
                    {weightLimitStr || "—"}
                  </strong>
                </div>
                <div className="ops-shipment-package__fact">
                  <span
                    className="ops-shipment-package__fact-label"
                    data-testid={`${testId}-package-${boxIndex}-packed-weight-label`}
                    data-test-id={`${testId}-package-${boxIndex}-packed-weight-label`}
                  >
                    <span className="ops-shipment-package__fact-icon" aria-hidden="true"><Inventory2OutlinedIcon fontSize="small" /></span>
                    {labels.packedWeight}
                  </span>
                  <strong
                    className="ops-shipment-package__fact-value"
                    data-testid={`${testId}-package-${boxIndex}-packed-weight-value`}
                    data-test-id={`${testId}-package-${boxIndex}-packed-weight-value`}
                  >
                    {packedWeightStr || "—"}
                  </strong>
                </div>
              </div>
              <div className="ops-shipment-package__products">
                {resolvedLines.length > 0 ? (
                  resolvedLines.map((line) => (
                    <div
                      key={line.key}
                      className="ops-shipment-package__product-item"
                      data-testid={`${testId}-package-${boxIndex}-product-${line.key}`}
                      data-test-id={`${testId}-package-${boxIndex}-product-${line.key}`}
                    >
                      <div className="ops-shipment-package__product-info">
                        {line.images ? (
                          <ProductImageGallery
                            displayMode="thumbnail"
                            size={44}
                            images={line.images}
                            title={line.title}
                            showImageCounter={false}
                            variantModalType="tabs"
                            testId={`${testId}-product-gallery-${line.key}`}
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
                          <span
                            className="ops-shipment-package__product-title"
                            title={line.title}
                            data-testid={`${testId}-package-${boxIndex}-product-${line.key}-title`}
                            data-test-id={`${testId}-package-${boxIndex}-product-${line.key}-title`}
                          >
                            {line.title}
                          </span>
                          {(line.variant && line.variant !== "Default") || line.colorLabel || line.packagingType ? (
                            <span
                              className="ops-shipment-package__product-sub"
                              title={line.subtitle}
                              style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "5px" }}
                            >
                              {line.variant && line.variant !== "Default" && (
                                <span
                                  data-testid={`${testId}-package-${boxIndex}-product-${line.key}-variant`}
                                  data-test-id={`${testId}-package-${boxIndex}-product-${line.key}-variant`}
                                >
                                  {line.variant}
                                </span>
                              )}
                              {line.variant && line.variant !== "Default" && line.colorLabel && <span aria-hidden="true">·</span>}
                              {line.colorLabel && (
                                <span
                                  style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
                                  data-testid={`${testId}-package-${boxIndex}-product-${line.key}-color`}
                                  data-test-id={`${testId}-package-${boxIndex}-product-${line.key}-color`}
                                >
                                  {line.color && (
                                    <span
                                      aria-hidden="true"
                                      style={{
                                        width: 8,
                                        height: 8,
                                        borderRadius: "50%",
                                        backgroundColor: line.color,
                                        border: "1px solid rgba(15, 23, 42, 0.18)",
                                        flexShrink: 0,
                                      }}
                                    />
                                  )}
                                  <span>{line.colorLabel}</span>
                                </span>
                              )}
                              {(line.colorLabel || (line.variant && line.variant !== "Default")) && line.packagingType && (
                                <span aria-hidden="true">·</span>
                              )}
                              {line.packagingType && (
                                <span
                                  data-testid={`${testId}-package-${boxIndex}-product-${line.key}-packaging-type`}
                                  data-test-id={`${testId}-package-${boxIndex}-product-${line.key}-packaging-type`}
                                >
                                  {line.packagingType}
                                </span>
                              )}
                            </span>
                          ) : null}
                          {(line.sku || line.upc) && (
                            <span
                              className="ops-shipment-package__product-sub"
                              data-testid={`${testId}-package-${boxIndex}-product-${line.key}-codes`}
                              data-test-id={`${testId}-package-${boxIndex}-product-${line.key}-codes`}
                            >
                              {[
                                line.sku ? (line.sku.startsWith("SKU:") ? line.sku : `SKU: ${line.sku}`) : null,
                                line.upc ? (line.upc.startsWith("UPC:") ? line.upc : `UPC: ${line.upc}`) : null,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          )}
                          {(line.dimensions || line.weight) && (
                            <span
                              className="ops-shipment-package__product-sub"
                              style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "6px" }}
                            >
                              {line.dimensions && (
                                <span
                                  style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                                  title={labels.dimensions}
                                  data-testid={`${testId}-package-${boxIndex}-product-${line.key}-dimensions`}
                                  data-test-id={`${testId}-package-${boxIndex}-product-${line.key}-dimensions`}
                                >
                                  <StraightenOutlinedIcon sx={{ fontSize: 13 }} aria-hidden="true" />
                                  <span>{line.dimensions}</span>
                                </span>
                              )}
                              {line.dimensions && line.weight && <span aria-hidden="true">·</span>}
                              {line.weight && (
                                <span
                                  style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
                                  title="Weight"
                                  data-testid={`${testId}-package-${boxIndex}-product-${line.key}-weight`}
                                  data-test-id={`${testId}-package-${boxIndex}-product-${line.key}-weight`}
                                >
                                  <ScaleOutlinedIcon sx={{ fontSize: 13 }} aria-hidden="true" />
                                  <span>{line.weight}</span>
                                </span>
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                      <div
                        className="ops-shipment-package__product-qty"
                        data-testid={`${testId}-package-${boxIndex}-product-${line.key}-quantity`}
                        data-test-id={`${testId}-package-${boxIndex}-product-${line.key}-quantity`}
                      >
                        {line.quantity.toLocaleString()} {line.quantity === 1 ? labels.unitSingular : labels.unitPlural}
                      </div>
                    </div>
                  ))
                ) : (
                  <div
                    className="ops-shipment-package__empty-products"
                    data-testid={`${testId}-package-${boxIndex}-empty`}
                    data-test-id={`${testId}-package-${boxIndex}-empty`}
                  >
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
