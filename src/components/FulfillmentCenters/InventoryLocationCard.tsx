import { type KeyboardEvent as ReactKeyboardEvent } from "react";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import NorthEastOutlinedIcon from "@mui/icons-material/NorthEastOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import OutboxOutlinedIcon from "@mui/icons-material/OutboxOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import AssignmentReturnOutlinedIcon from "@mui/icons-material/AssignmentReturnOutlined";
import { OpsText } from "../Primitives/typography";
import { GridChip } from "../Grid/GridChip";
import { ContactDetailsCard } from "../Grid/ContactDetailsCard";
import type { InventoryLocationCardData, OpsCardProps } from "../../types";
import {
  formatOpsCurrency,
  formatOpsDateTime,
  formatOpsNumber,
} from "../../utils/formatters";

export interface InventoryLocationCardLabels {
  rootAriaLabelTemplate: string;
  interactiveHint: string;
  criticalStock: string;
  reorderSoon: string;
  healthyStock: string;
  missingValue: string;
  uniqueProductsTitleTemplate: string;
  uniquePackagesTitleTemplate: string;
  uniqueProductLabelTemplate: string;
  uniquePackageLabelTemplate: string;
  uniqueProductSingular: string;
  uniqueProductsPlural: string;
  uniquePackageSingular: string;
  uniquePackagesPlural: string;
  productsOnHand: string;
  productsInStock: string;
  productStockValue: string;
  packagesOnHand: string;
  packagesInStock: string;
  packageStockValue: string;
  storageCapacity: string;
  maximumSuffix: string;
  capacityValueTemplate: string;
  productCapacityAriaLabelTemplate: string;
  packageCapacityAriaLabelTemplate: string;
  reorderThreshold: string;
  maximumThreshold: string;
  productUnitSingular: string;
  productUnitPlural: string;
  packageUnitSingular: string;
  packageUnitPlural: string;
  thresholdTitleTemplate: string;
  lastRestockedTitleTemplate: string;
  restockedTemplate: string;
  ordersAndLogistics: string;
  pendingPickup: string;
  pendingPickupTitleTemplate: string;
  inTransit: string;
  inTransitTitleTemplate: string;
  returnsInTransit: string;
  returnsInTransitTitleTemplate: string;
}

export const DEFAULT_INVENTORY_LOCATION_CARD_LABELS: InventoryLocationCardLabels = {
  rootAriaLabelTemplate: "Inventory location {name}{interactiveHint}",
  interactiveHint: ", click to inspect location inventory",
  criticalStock: "Critical stock",
  reorderSoon: "Reorder soon",
  healthyStock: "Healthy stock",
  missingValue: "—",
  uniqueProductsTitleTemplate: "{count} unique {noun} stocked here",
  uniquePackagesTitleTemplate: "{count} unique {noun} stocked here",
  uniqueProductLabelTemplate: "unique {noun}",
  uniquePackageLabelTemplate: "unique {noun}",
  uniqueProductSingular: "product",
  uniqueProductsPlural: "products",
  uniquePackageSingular: "package",
  uniquePackagesPlural: "packages",
  productsOnHand: "Products on hand",
  productsInStock: "Products in stock",
  productStockValue: "Product value",
  packagesOnHand: "Packages on hand",
  packagesInStock: "Packages in stock",
  packageStockValue: "Package value",
  storageCapacity: "Storage capacity",
  maximumSuffix: "max",
  capacityValueTemplate: "{count} / {max} {unit}",
  productCapacityAriaLabelTemplate: "Product storage capacity {percent}%",
  packageCapacityAriaLabelTemplate: "Package storage capacity {percent}%",
  reorderThreshold: "Reorder threshold",
  maximumThreshold: "Maximum level",
  productUnitSingular: "unit",
  productUnitPlural: "units",
  packageUnitSingular: "unit",
  packageUnitPlural: "units",
  thresholdTitleTemplate: "{label}: {count} {unit}",
  lastRestockedTitleTemplate: "Last restocked on {date}",
  restockedTemplate: "Restocked {date}",
  ordersAndLogistics: "Orders & logistics",
  pendingPickup: "Pending pickup",
  pendingPickupTitleTemplate: "{count} orders pending pickup",
  inTransit: "In transit",
  inTransitTitleTemplate: "{count} shipments in transit",
  returnsInTransit: "Returns in transit",
  returnsInTransitTitleTemplate: "{count} returns in transit",
};

export type InventoryLocationCardProps = OpsCardProps<InventoryLocationCardData> & {
  labels?: Partial<InventoryLocationCardLabels>;
  /** Controls the card composition. Horizontal places location identity beside its stock cards. */
  layout?: "horizontal" | "vertical";
  testId?: string;
};

function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

export function InventoryLocationCard({
  data,
  labels: suppliedLabels,
  className = "",
  style,
  onClick,
  onHover,
  layout = "vertical",
  testId = "inventory-location-card",
  disabledBgCard = false,
}: Readonly<InventoryLocationCardProps>): JSX.Element {
  const labels: InventoryLocationCardLabels = { ...DEFAULT_INVENTORY_LOCATION_CARD_LABELS, ...suppliedLabels };
  const packageOnHand = data.packageOnHand;
  const packageReorderPoint = data.packageReorderPoint != null && Number.isFinite(data.packageReorderPoint)
    ? data.packageReorderPoint
    : undefined;
  const packageMaxStockLevel = data.packageMaxStockLevel != null && Number.isFinite(data.packageMaxStockLevel)
    ? data.packageMaxStockLevel
    : undefined;
  const packageStockValue = data.packageInventoryValue ?? data.packageStockValue;
  const hasPackageStock = packageOnHand != null || packageReorderPoint != null || packageMaxStockLevel != null || packageStockValue != null;

  const uniqueProducts = data.uniqueProductsCount ?? data.uniqueProducts;
  const uniquePackages = data.uniquePackagesCount ?? data.uniquePackages;
  const hasCatalogIndicators = uniqueProducts != null || uniquePackages != null;

  const pendingPickup = data.ordersPendingPickup ?? data.pendingPickupOrders ?? data.pendingPickupCount;
  const inTransit = data.ordersInTransit ?? data.inTransitOrders ?? data.inTransitCount;
  const returnsInTransit = data.returnsInTransit ?? data.returnsInTransitCount;
  const hasLogisticsActivity = pendingPickup != null || inTransit != null || returnsInTransit != null;

  const hasReorderPoint = data.reorderPoint != null && Number.isFinite(data.reorderPoint);
  const reorderPoint = hasReorderPoint ? data.reorderPoint : undefined;
  const lowStock = reorderPoint != null && data.onHand <= reorderPoint;
  const isCritical = lowStock && data.criticalStockLevel != null && data.onHand <= data.criticalStockLevel;

  const targetStock = data.maxStockLevel != null && data.maxStockLevel > 0
    ? data.maxStockLevel
    : undefined;

  const productRatio = targetStock == null ? 0 : Math.min(Math.max(data.onHand, 0) / targetStock, 1);
  const productPercent = Math.round(productRatio * 100);

  const packageTargetStock = packageMaxStockLevel != null && packageMaxStockLevel > 0
    ? packageMaxStockLevel
    : undefined;

  const packageRatio =
    packageOnHand == null || packageTargetStock == null
      ? 0
      : Math.min(Math.max(packageOnHand, 0) / packageTargetStock, 1);
  const packagePercent = Math.round(packageRatio * 100);
  const restockDate = data.restockDate?.trim();
  const packageRestockDate = data.packageRestockDate?.trim() || restockDate;

  const productStatus =
    data.status === null
      ? undefined
      : data.status ?? (reorderPoint == null ? undefined : isCritical ? labels.criticalStock : lowStock ? labels.reorderSoon : labels.healthyStock);

  const productChipColor = isCritical ? "#b91c1c" : lowStock ? "#b45309" : "#15803d";
  const packageLowStock = packageReorderPoint != null && packageOnHand != null && packageOnHand <= packageReorderPoint;
  const packageIsCritical = packageOnHand != null
    && packageLowStock
    && data.packageCriticalStockLevel != null
    && packageOnHand <= data.packageCriticalStockLevel;
  const packageStatus = data.status === null
    ? undefined
    : data.status ?? (packageReorderPoint == null || packageOnHand == null
      ? productStatus
      : packageIsCritical ? labels.criticalStock : packageLowStock ? labels.reorderSoon : labels.healthyStock);
  const packageChipColor = packageReorderPoint == null
    ? productChipColor
    : packageIsCritical ? "#b91c1c" : packageLowStock ? "#b45309" : "#15803d";

  const contactPhone = data.contactPhone?.trim();
  const contactEmail = data.contactEmail?.trim();
  const contactName = data.contactName?.trim();

  const renderThreshold = (
    label: string,
    value: number | null | undefined,
    singularUnit: string,
    pluralUnit: string,
    thresholdKey: string,
  ) => {
    const formattedValue = value == null
      ? labels.missingValue
      : `${formatOpsNumber(value, data.locale)} ${value === 1 ? singularUnit : pluralUnit}`;
    return (
      <span
        className="ops-inventory-location-card__threshold"
        title={interpolate(labels.thresholdTitleTemplate, { label, value: formattedValue })}
        data-testid={`${testId}-${thresholdKey}`}
        data-test-id={`${testId}-${thresholdKey}`}
      >
        <strong data-testid={`${testId}-${thresholdKey}-value`} data-test-id={`${testId}-${thresholdKey}-value`}>{formattedValue}</strong>
        <span data-testid={`${testId}-${thresholdKey}-label`} data-test-id={`${testId}-${thresholdKey}-label`}>{label}</span>
      </span>
    );
  };

  const formatCapacity = (current: number, maximum: number, percent: number) => interpolate(labels.capacityValueTemplate, {
    current: formatOpsNumber(current, data.locale),
    maximum: formatOpsNumber(maximum, data.locale),
    percent,
    maximumSuffix: labels.maximumSuffix,
  });
  const formatRestocked = (date: string) => {
    const formattedDate = formatOpsDateTime(date, data.locale, data.timeZone, { month: "short", day: "numeric", year: "numeric" });
    return {
      title: interpolate(labels.lastRestockedTitleTemplate, { date: formatOpsDateTime(date, data.locale, data.timeZone) }),
      text: interpolate(labels.restockedTemplate, { date: formattedDate }),
    };
  };

  const addressLine = [data.address, data.city, data.country].filter(Boolean).join(", ");

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (!onClick || event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick(data);
    }
  };

  const isClickable = Boolean(onClick);

  return (
    <article
      className={`ops-inventory-location-card ops-inventory-location-card--${layout} ${disabledBgCard ? "ops-inventory-location-card--unframed" : ""} ops-card ops-card--inventory ${hasLogisticsActivity ? "ops-inventory-location-card--has-logistics-activity" : ""} ${isClickable ? "ops-inventory-location-card--clickable ops-card--clickable" : ""} ${className}`.trim()}
      style={disabledBgCard ? { background: "transparent", border: "none", boxShadow: "none", ...style } : style}
      data-testid={testId}
      data-test-id={testId}
      aria-label={interpolate(labels.rootAriaLabelTemplate, { name: data.name, interactiveHint: isClickable ? labels.interactiveHint : "" })}
      tabIndex={isClickable ? 0 : undefined}
      role={isClickable ? "button" : undefined}
      onClick={isClickable ? () => onClick?.(data) : undefined}
      onKeyDown={isClickable ? handleKeyDown : undefined}
      onPointerEnter={onHover ? () => onHover(data) : undefined}
    >
      {/* Topline: Location icon + Name + Action Arrow */}
      <div className="ops-inventory-location-card__topline ops-card__topline">
        <div className="ops-inventory-location-card__topline-left">
          <div className="ops-inventory-location-card__icon-tile ops-icon-tile ops-icon-tile--sage" aria-hidden="true">
            <PlaceOutlinedIcon sx={{ fontSize: 20 }} />
          </div>
          <div className="ops-inventory-location-card__identity">
            {data.code && (
              <span className="ops-inventory-location-card__eyebrow ops-eyebrow" data-testid={`${testId}-code`} data-test-id={`${testId}-code`}>
                {data.code}
              </span>
            )}
            <OpsText kind="heading" component="h3" className="ops-inventory-location-card__title" data-testid={`${testId}-title`} data-test-id={`${testId}-title`}>
              {data.name}
            </OpsText>
          </div>
        </div>
        {isClickable && (
          <span className="ops-inventory-location-card__arrow ops-card__arrow" aria-hidden="true">
            <NorthEastOutlinedIcon sx={{ fontSize: 16 }} />
          </span>
        )}
      </div>

      {/* Address */}
      {addressLine && (
        <OpsText kind="body" component="p" className="ops-inventory-location-card__address ops-inventory-card__address" data-testid={`${testId}-address`} data-test-id={`${testId}-address`}>
          <PlaceOutlinedIcon sx={{ fontSize: 15 }} />
          <span data-testid={`${testId}-address-value`} data-test-id={`${testId}-address-value`}>{addressLine}</span>
        </OpsText>
      )}

      {/* Unique Catalog Indicator */}
      {hasCatalogIndicators && (
        <div className="ops-inventory-location-card__catalog-indicator" data-testid={`${testId}-catalog-indicator`} data-test-id={`${testId}-catalog-indicator`}>
          {uniqueProducts != null && (
            <span
              className="ops-inventory-location-card__catalog-pill ops-inventory-location-card__catalog-pill--products"
              title={interpolate(labels.uniqueProductsTitleTemplate, { count: formatOpsNumber(uniqueProducts, data.locale) })}
              data-testid={`${testId}-unique-products`}
              data-test-id={`${testId}-unique-products`}
            >
              <Inventory2OutlinedIcon sx={{ fontSize: 14 }} aria-hidden="true" />
              <strong data-testid={`${testId}-unique-products-value`} data-test-id={`${testId}-unique-products-value`}>{formatOpsNumber(uniqueProducts, data.locale)}</strong>
              <span data-testid={`${testId}-unique-products-label`} data-test-id={`${testId}-unique-products-label`}>{interpolate(labels.uniqueProductLabelTemplate, { count: "", noun: uniqueProducts === 1 ? labels.uniqueProductSingular : labels.uniqueProductsPlural, label: uniqueProducts === 1 ? labels.uniqueProductSingular : labels.uniqueProductsPlural }).trim()}</span>
            </span>
          )}
          {uniquePackages != null && (
            <span
              className="ops-inventory-location-card__catalog-pill ops-inventory-location-card__catalog-pill--packages"
              title={interpolate(labels.uniquePackagesTitleTemplate, { count: formatOpsNumber(uniquePackages, data.locale) })}
              data-testid={`${testId}-unique-packages`}
              data-test-id={`${testId}-unique-packages`}
            >
              <AllInboxOutlinedIcon sx={{ fontSize: 14 }} aria-hidden="true" />
              <strong data-testid={`${testId}-unique-packages-value`} data-test-id={`${testId}-unique-packages-value`}>{formatOpsNumber(uniquePackages, data.locale)}</strong>
              <span data-testid={`${testId}-unique-packages-label`} data-test-id={`${testId}-unique-packages-label`}>{interpolate(labels.uniquePackageLabelTemplate, { count: "", noun: uniquePackages === 1 ? labels.uniquePackageSingular : labels.uniquePackagesPlural, label: uniquePackages === 1 ? labels.uniquePackageSingular : labels.uniquePackagesPlural }).trim()}</span>
            </span>
          )}
        </div>
      )}

      {/* Prominent Dual Stock Cards (Products & Packages) */}
      <div className="ops-inventory-location-card__stock-cards" data-testid={`${testId}-stock-cards`} data-test-id={`${testId}-stock-cards`}>
        {/* Card 1: Products Inventory */}
        <div
          className="ops-inventory-location-card__stock-card ops-inventory-location-card__stock-card--product"
          data-testid={`${testId}-product-card`}
          data-test-id={`${testId}-product-card`}
        >
          {/* Card Topline: Icon + Label + Status Chip */}
          <div className="ops-inventory-location-card__card-header">
            <div className="ops-inventory-location-card__card-title">
              <div className="ops-inventory-location-card__card-icon ops-inventory-location-card__card-icon--product" aria-hidden="true">
                <Inventory2OutlinedIcon sx={{ fontSize: 16 }} />
              </div>
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700, fontSize: "13px" }} data-testid={`${testId}-product-title`} data-test-id={`${testId}-product-title`}>
                {labels.productsOnHand}
              </OpsText>
            </div>
            {productStatus && (
              <GridChip
                label={productStatus}
                color={productChipColor}
                className="ops-inventory-location-card__stock-status"
                testId={`${testId}-product-status`}
              />
            )}
          </div>

          {/* Hero Row: On Hand + Stock Value */}
          <div className="ops-inventory-location-card__hero-row">
            <div className="ops-inventory-location-card__hero-stat">
              <OpsText kind="heading" component="strong" className="ops-inventory-location-card__stock-number" sx={{ fontWeight: 800 }} data-testid={`${testId}-product-on-hand-value`} data-test-id={`${testId}-product-on-hand-value`}>
                {formatOpsNumber(data.onHand, data.locale)}
              </OpsText>
              <span className="ops-inventory-location-card__hero-sub" data-testid={`${testId}-product-on-hand-label`} data-test-id={`${testId}-product-on-hand-label`}>{labels.productsInStock}</span>
            </div>
            {data.inventoryValue != null && data.currency && (
              <div className="ops-inventory-location-card__hero-value">
                <span className="ops-inventory-location-card__value-amount" data-testid={`${testId}-product-stock-value`} data-test-id={`${testId}-product-stock-value`}>
                  {formatOpsCurrency(data.inventoryValue, {
                    locale: data.locale,
                    currency: data.currency,
                    currencyDisplay: data.currencyDisplay,
                  })}
                </span>
                <span className="ops-inventory-location-card__value-label" data-testid={`${testId}-product-stock-value-label`} data-test-id={`${testId}-product-stock-value-label`}>{labels.productStockValue}</span>
              </div>
            )}
          </div>

          {/* Individual Product Capacity Progress Bar */}
          {targetStock != null && (
            <div className="ops-inventory-location-card__card-meter-wrap">
              <div className="ops-inventory-location-card__meter-label-row">
                <span className="ops-inventory-location-card__meter-label" data-testid={`${testId}-product-capacity-label`} data-test-id={`${testId}-product-capacity-label`}>{labels.storageCapacity}</span>
                <span className="ops-inventory-location-card__meter-val" data-testid={`${testId}-product-capacity-value`} data-test-id={`${testId}-product-capacity-value`}>{formatCapacity(data.onHand, targetStock, productPercent)}</span>
              </div>
              <div
                className={`ops-inventory-location-card__card-meter ${
                  isCritical ? "ops-inventory-location-card__card-meter--critical" : lowStock ? "ops-inventory-location-card__card-meter--low" : ""
                }`}
                aria-label={interpolate(labels.productCapacityAriaLabelTemplate, { percent: productPercent })}
              >
                <span style={{ width: `${Math.min(Math.max(productRatio * 100, 4), 100)}%` }} />
              </div>
            </div>
          )}

          {/* Thresholds & Restock Footer */}
          <div className="ops-inventory-location-card__card-footer">
            <div className="ops-inventory-location-card__thresholds">
              {renderThreshold(labels.reorderThreshold, reorderPoint, labels.productUnitSingular, labels.productUnitPlural, "product-reorder")}
              {renderThreshold(labels.maximumThreshold, data.maxStockLevel != null && Number.isFinite(data.maxStockLevel) ? data.maxStockLevel : undefined, labels.productUnitSingular, labels.productUnitPlural, "product-max")}
            </div>
            {restockDate && (
              <span className="ops-inventory-location-card__restock" title={formatRestocked(restockDate).title} data-testid={`${testId}-product-restock`} data-test-id={`${testId}-product-restock`}>
                <AccessTimeOutlinedIcon sx={{ fontSize: 13 }} aria-hidden="true" />
                <span>{formatRestocked(restockDate).text}</span>
              </span>
            )}
          </div>
        </div>

        {/* Card 2: Packages & Packaging Materials */}
        {hasPackageStock && (
          <div
            className="ops-inventory-location-card__stock-card ops-inventory-location-card__stock-card--package"
            data-testid={`${testId}-package-card`}
            data-test-id={`${testId}-package-card`}
          >
            {/* Card Topline: Icon + Label + Status Chip */}
            <div className="ops-inventory-location-card__card-header">
              <div className="ops-inventory-location-card__card-title">
                <div className="ops-inventory-location-card__card-icon ops-inventory-location-card__card-icon--package" aria-hidden="true">
                  <AllInboxOutlinedIcon sx={{ fontSize: 16 }} />
                </div>
                <OpsText kind="body" component="strong" sx={{ fontWeight: 700, fontSize: "13px" }} data-testid={`${testId}-package-title`} data-test-id={`${testId}-package-title`}>
                  {labels.packagesOnHand}
                </OpsText>
              </div>
              {packageStatus && (
                <GridChip
                  label={packageStatus}
                  color={packageChipColor}
                  className="ops-inventory-location-card__stock-status"
                  testId={`${testId}-package-status`}
                />
              )}
            </div>

            {/* Hero Row: On Hand + Package Stock Value */}
            <div className="ops-inventory-location-card__hero-row">
              <div className="ops-inventory-location-card__hero-stat">
                <OpsText kind="heading" component="strong" className="ops-inventory-location-card__stock-number ops-inventory-location-card__stock-number--pkg" sx={{ fontWeight: 800 }} data-testid={`${testId}-package-on-hand-value`} data-test-id={`${testId}-package-on-hand-value`}>
                  {packageOnHand != null ? formatOpsNumber(packageOnHand, data.locale) : labels.missingValue}
                </OpsText>
                <span className="ops-inventory-location-card__hero-sub" data-testid={`${testId}-package-on-hand-label`} data-test-id={`${testId}-package-on-hand-label`}>{labels.packagesInStock}</span>
              </div>
              {packageStockValue != null && data.currency && (
                <div className="ops-inventory-location-card__hero-value">
                  <span className="ops-inventory-location-card__value-amount ops-inventory-location-card__value-amount--pkg" data-testid={`${testId}-package-stock-value`} data-test-id={`${testId}-package-stock-value`}>
                    {formatOpsCurrency(packageStockValue, {
                      locale: data.locale,
                      currency: data.currency,
                      currencyDisplay: data.currencyDisplay,
                    })}
                  </span>
                  <span className="ops-inventory-location-card__value-label" data-testid={`${testId}-package-stock-value-label`} data-test-id={`${testId}-package-stock-value-label`}>{labels.packageStockValue}</span>
                </div>
              )}
            </div>

            {/* Individual Package Capacity Progress Bar */}
            {packageTargetStock != null && (
              <div className="ops-inventory-location-card__card-meter-wrap">
                <div className="ops-inventory-location-card__meter-label-row">
                  <span className="ops-inventory-location-card__meter-label" data-testid={`${testId}-package-capacity-label`} data-test-id={`${testId}-package-capacity-label`}>{labels.storageCapacity}</span>
                  <span className="ops-inventory-location-card__meter-val" data-testid={`${testId}-package-capacity-value`} data-test-id={`${testId}-package-capacity-value`}>{formatCapacity(packageOnHand ?? 0, packageTargetStock, packagePercent)}</span>
                </div>
                <div
                  className={`ops-inventory-location-card__card-meter ops-inventory-location-card__card-meter--pkg ${
                    packageIsCritical ? "ops-inventory-location-card__card-meter--critical" : packageLowStock ? "ops-inventory-location-card__card-meter--low" : ""
                  }`}
                  aria-label={interpolate(labels.packageCapacityAriaLabelTemplate, { percent: packagePercent })}
                >
                  <span style={{ width: `${Math.min(Math.max(packageRatio * 100, 4), 100)}%` }} />
                </div>
              </div>
            )}

            {/* Thresholds & Restock Footer */}
            <div className="ops-inventory-location-card__card-footer">
              <div className="ops-inventory-location-card__thresholds">
                {renderThreshold(labels.reorderThreshold, packageReorderPoint, labels.packageUnitSingular, labels.packageUnitPlural, "package-reorder")}
                {renderThreshold(labels.maximumThreshold, packageMaxStockLevel, labels.packageUnitSingular, labels.packageUnitPlural, "package-max")}
              </div>
              {packageRestockDate && (
                <span className="ops-inventory-location-card__restock" title={formatRestocked(packageRestockDate).title} data-testid={`${testId}-package-restock`} data-test-id={`${testId}-package-restock`}>
                  <AccessTimeOutlinedIcon sx={{ fontSize: 13 }} aria-hidden="true" />
                  <span>{formatRestocked(packageRestockDate).text}</span>
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Orders & Logistics Throughput */}
      {hasLogisticsActivity && (
        <div className="ops-inventory-location-card__activity" data-testid={`${testId}-activity`} data-test-id={`${testId}-activity`}>
          <div className="ops-inventory-location-card__activity-header">
            <span data-testid={`${testId}-activity-title`} data-test-id={`${testId}-activity-title`}>{labels.ordersAndLogistics}</span>
          </div>
          <div className="ops-inventory-location-card__activity-grid">
            {pendingPickup != null && (
              <div
                className="ops-inventory-location-card__activity-tile ops-inventory-location-card__activity-tile--pickup"
                title={interpolate(labels.pendingPickupTitleTemplate, { count: formatOpsNumber(pendingPickup, data.locale) })}
                data-testid={`${testId}-pending-pickup`}
                data-test-id={`${testId}-pending-pickup`}
              >
                <div className="ops-inventory-location-card__activity-tile-icon">
                  <OutboxOutlinedIcon sx={{ fontSize: 16 }} aria-hidden="true" />
                </div>
                <div className="ops-inventory-location-card__activity-tile-body">
                  <strong data-testid={`${testId}-pending-pickup-value`} data-test-id={`${testId}-pending-pickup-value`}>{formatOpsNumber(pendingPickup, data.locale)}</strong>
                  <span data-testid={`${testId}-pending-pickup-label`} data-test-id={`${testId}-pending-pickup-label`}>{labels.pendingPickup}</span>
                </div>
              </div>
            )}
            {inTransit != null && (
              <div
                className="ops-inventory-location-card__activity-tile ops-inventory-location-card__activity-tile--transit"
                title={interpolate(labels.inTransitTitleTemplate, { count: formatOpsNumber(inTransit, data.locale) })}
                data-testid={`${testId}-in-transit`}
                data-test-id={`${testId}-in-transit`}
              >
                <div className="ops-inventory-location-card__activity-tile-icon">
                  <LocalShippingOutlinedIcon sx={{ fontSize: 16 }} aria-hidden="true" />
                </div>
                <div className="ops-inventory-location-card__activity-tile-body">
                  <strong data-testid={`${testId}-in-transit-value`} data-test-id={`${testId}-in-transit-value`}>{formatOpsNumber(inTransit, data.locale)}</strong>
                  <span data-testid={`${testId}-in-transit-label`} data-test-id={`${testId}-in-transit-label`}>{labels.inTransit}</span>
                </div>
              </div>
            )}
            {returnsInTransit != null && (
              <div
                className="ops-inventory-location-card__activity-tile ops-inventory-location-card__activity-tile--returns"
                title={interpolate(labels.returnsInTransitTitleTemplate, { count: formatOpsNumber(returnsInTransit, data.locale) })}
                data-testid={`${testId}-returns-in-transit`}
                data-test-id={`${testId}-returns-in-transit`}
              >
                <div className="ops-inventory-location-card__activity-tile-icon">
                  <AssignmentReturnOutlinedIcon sx={{ fontSize: 16 }} aria-hidden="true" />
                </div>
                <div className="ops-inventory-location-card__activity-tile-body">
                  <strong data-testid={`${testId}-returns-in-transit-value`} data-test-id={`${testId}-returns-in-transit-value`}>{formatOpsNumber(returnsInTransit, data.locale)}</strong>
                  <span data-testid={`${testId}-returns-in-transit-label`} data-test-id={`${testId}-returns-in-transit-label`}>{labels.returnsInTransit}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Contact Information */}
      {(contactName || contactPhone || contactEmail) && (
        <div className="ops-inventory-location-card__contact">
          <ContactDetailsCard
            data={{
              name: contactName,
              phone: contactPhone,
              email: contactEmail,
              countryCode: data.contactCountryCode,
            }}
            cardTone="green"
            testId={`${testId}-contact`}
          />
        </div>
      )}
    </article>
  );
}

export default InventoryLocationCard;
