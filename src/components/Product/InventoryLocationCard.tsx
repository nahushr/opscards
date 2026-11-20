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
import { GridUserDetailsCell } from "../Grid/GridUserDetailsCell";
import type { InventoryLocationCardData, OpsCardProps } from "../../types";
import {
  formatOpsCurrency,
  formatOpsDateTime,
  formatOpsNumber,
} from "../../utils/formatters";

export type InventoryLocationCardProps = OpsCardProps<InventoryLocationCardData> & {
  testId?: string;
};

export function InventoryLocationCard({
  data,
  className = "",
  style,
  onClick,
  onHover,
  testId = "inventory-location-card",
}: Readonly<InventoryLocationCardProps>): JSX.Element {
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
  const isCritical = lowStock && data.onHand <= Math.max(1, Math.floor((reorderPoint ?? 0) * 0.25));

  const targetStock =
    data.maxStockLevel != null && data.maxStockLevel > 0
      ? data.maxStockLevel
      : reorderPoint != null && reorderPoint > 0
        ? reorderPoint * 2
        : undefined;

  const productRatio = targetStock == null ? 0 : Math.min(Math.max(data.onHand, 0) / targetStock, 1);
  const productPercent = Math.round(productRatio * 100);

  const packageTargetStock =
    packageMaxStockLevel != null && packageMaxStockLevel > 0
      ? packageMaxStockLevel
      : packageReorderPoint != null && packageReorderPoint > 0
        ? packageReorderPoint * 2
        : undefined;

  const packageRatio =
    packageOnHand == null || packageTargetStock == null
      ? 0
      : Math.min(Math.max(packageOnHand, 0) / packageTargetStock, 1);
  const packagePercent = Math.round(packageRatio * 100);
  const packageRestockDate = data.packageRestockDate ?? data.restockDate;

  const productStatus =
    data.status === null
      ? undefined
      : data.status ?? (reorderPoint == null ? undefined : isCritical ? "Critical stock" : lowStock ? "Reorder soon" : "Healthy stock");

  const productChipColor = isCritical ? "#b91c1c" : lowStock ? "#b45309" : "#15803d";
  const packageLowStock = packageReorderPoint != null && packageOnHand != null && packageOnHand <= packageReorderPoint;
  const packageIsCritical = packageOnHand != null && packageLowStock && packageOnHand <= Math.max(1, Math.floor((packageReorderPoint ?? 0) * 0.25));
  const packageStatus = data.status === null
    ? undefined
    : data.status ?? (packageReorderPoint == null || packageOnHand == null
      ? productStatus
      : packageIsCritical ? "Critical stock" : packageLowStock ? "Reorder soon" : "Healthy stock");
  const packageChipColor = packageReorderPoint == null
    ? productChipColor
    : packageIsCritical ? "#b91c1c" : packageLowStock ? "#b45309" : "#15803d";

  const contactPhone = data.contactPhone?.trim();
  const contactEmail = data.contactEmail?.trim();
  const contactName = data.contactName?.trim();

  const renderThreshold = (label: string, value: number | null | undefined, unitLabel: string) => (
    <span className="ops-inventory-location-card__threshold" title={`${label}: ${value == null ? "—" : `${formatOpsNumber(value, data.locale)} ${unitLabel}`}`}>
      <strong>{value == null ? "—" : `${formatOpsNumber(value, data.locale)} ${unitLabel}`}</strong>
      <span>{label}</span>
    </span>
  );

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
      className={`ops-inventory-location-card ops-card ops-card--inventory ${isClickable ? "ops-inventory-location-card--clickable ops-card--clickable" : ""} ${className}`.trim()}
      style={style}
      data-test-id={testId}
      aria-label={`${data.name} inventory${isClickable ? ". Press Enter to open." : ""}`}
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
              <span className="ops-inventory-location-card__eyebrow ops-eyebrow">
                {data.code}
              </span>
            )}
            <OpsText kind="heading" component="h3" className="ops-inventory-location-card__title">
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
        <OpsText kind="body" component="p" className="ops-inventory-location-card__address ops-inventory-card__address">
          <PlaceOutlinedIcon sx={{ fontSize: 15 }} />
          <span>{addressLine}</span>
        </OpsText>
      )}

      {/* Unique Catalog Indicator */}
      {hasCatalogIndicators && (
        <div className="ops-inventory-location-card__catalog-indicator" data-test-id={`${testId}-catalog-indicator`}>
          {uniqueProducts != null && (
            <span
              className="ops-inventory-location-card__catalog-pill ops-inventory-location-card__catalog-pill--products"
              title={`${formatOpsNumber(uniqueProducts, data.locale)} unique product lines stocked`}
              data-test-id={`${testId}-unique-products`}
            >
              <Inventory2OutlinedIcon sx={{ fontSize: 14 }} aria-hidden="true" />
              <strong>{formatOpsNumber(uniqueProducts, data.locale)}</strong>
              <span>unique {uniqueProducts === 1 ? "product" : "products"}</span>
            </span>
          )}
          {uniquePackages != null && (
            <span
              className="ops-inventory-location-card__catalog-pill ops-inventory-location-card__catalog-pill--packages"
              title={`${formatOpsNumber(uniquePackages, data.locale)} unique packaging types held`}
              data-test-id={`${testId}-unique-packages`}
            >
              <AllInboxOutlinedIcon sx={{ fontSize: 14 }} aria-hidden="true" />
              <strong>{formatOpsNumber(uniquePackages, data.locale)}</strong>
              <span>unique {uniquePackages === 1 ? "package" : "packages"}</span>
            </span>
          )}
        </div>
      )}

      {/* Prominent Dual Stock Cards (Products & Packages) */}
      <div className="ops-inventory-location-card__stock-cards" data-test-id={`${testId}-stock-cards`}>
        {/* Card 1: Products Inventory */}
        <div
          className="ops-inventory-location-card__stock-card ops-inventory-location-card__stock-card--product"
          data-test-id={`${testId}-product-card`}
        >
          {/* Card Topline: Icon + Label + Status Chip */}
          <div className="ops-inventory-location-card__card-header">
            <div className="ops-inventory-location-card__card-title">
              <div className="ops-inventory-location-card__card-icon ops-inventory-location-card__card-icon--product" aria-hidden="true">
                <Inventory2OutlinedIcon sx={{ fontSize: 16 }} />
              </div>
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700, fontSize: "13px" }}>
                Products on hand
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
              <OpsText kind="heading" component="strong" className="ops-inventory-location-card__stock-number" sx={{ fontWeight: 800 }}>
                {formatOpsNumber(data.onHand, data.locale)}
              </OpsText>
              <span className="ops-inventory-location-card__hero-sub">products in stock</span>
            </div>
            {data.inventoryValue != null && data.currency && (
              <div className="ops-inventory-location-card__hero-value">
                <span className="ops-inventory-location-card__value-amount">
                  {formatOpsCurrency(data.inventoryValue, {
                    locale: data.locale,
                    currency: data.currency,
                    currencyDisplay: data.currencyDisplay,
                  })}
                </span>
                <span className="ops-inventory-location-card__value-label">
                  Product stock value
                </span>
              </div>
            )}
          </div>

          {/* Individual Product Capacity Progress Bar */}
          {targetStock != null && (
            <div className="ops-inventory-location-card__card-meter-wrap">
              <div className="ops-inventory-location-card__meter-label-row">
                <span className="ops-inventory-location-card__meter-label">Storage capacity</span>
                <span className="ops-inventory-location-card__meter-val">
                  <strong>{productPercent}%</strong> ({formatOpsNumber(data.onHand, data.locale)} / {formatOpsNumber(targetStock, data.locale)} max)
                </span>
              </div>
              <div
                className={`ops-inventory-location-card__card-meter ${
                  isCritical ? "ops-inventory-location-card__card-meter--critical" : lowStock ? "ops-inventory-location-card__card-meter--low" : ""
                }`}
                aria-label={`${productPercent} percent of product stock capacity`}
              >
                <span style={{ width: `${Math.min(Math.max(productRatio * 100, 4), 100)}%` }} />
              </div>
            </div>
          )}

          {/* Thresholds & Restock Footer */}
          <div className="ops-inventory-location-card__card-footer">
            <div className="ops-inventory-location-card__thresholds">
              {renderThreshold("Reorder", reorderPoint, "products")}
              {renderThreshold("Max", data.maxStockLevel != null && Number.isFinite(data.maxStockLevel) ? data.maxStockLevel : undefined, "products")}
            </div>
            {data.restockDate && (
              <span className="ops-inventory-location-card__restock" title={`Last restocked: ${formatOpsDateTime(data.restockDate, data.locale, data.timeZone)}`}>
                <AccessTimeOutlinedIcon sx={{ fontSize: 13 }} aria-hidden="true" />
                <span>Restocked <strong>{formatOpsDateTime(data.restockDate, data.locale, data.timeZone, { month: "short", day: "numeric", year: "numeric" })}</strong></span>
              </span>
            )}
          </div>
        </div>

        {/* Card 2: Packages & Packaging Materials */}
        {hasPackageStock && (
          <div
            className="ops-inventory-location-card__stock-card ops-inventory-location-card__stock-card--package"
            data-test-id={`${testId}-package-card`}
          >
            {/* Card Topline: Icon + Label + Status Chip */}
            <div className="ops-inventory-location-card__card-header">
              <div className="ops-inventory-location-card__card-title">
                <div className="ops-inventory-location-card__card-icon ops-inventory-location-card__card-icon--package" aria-hidden="true">
                  <AllInboxOutlinedIcon sx={{ fontSize: 16 }} />
                </div>
                <OpsText kind="body" component="strong" sx={{ fontWeight: 700, fontSize: "13px" }}>
                  Packages on hand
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
                <OpsText kind="heading" component="strong" className="ops-inventory-location-card__stock-number ops-inventory-location-card__stock-number--pkg" sx={{ fontWeight: 800 }}>
                  {packageOnHand != null ? formatOpsNumber(packageOnHand, data.locale) : "—"}
                </OpsText>
                <span className="ops-inventory-location-card__hero-sub">packages in stock</span>
              </div>
              {packageStockValue != null && data.currency && (
                <div className="ops-inventory-location-card__hero-value">
                  <span className="ops-inventory-location-card__value-amount ops-inventory-location-card__value-amount--pkg">
                    {formatOpsCurrency(packageStockValue, {
                      locale: data.locale,
                      currency: data.currency,
                      currencyDisplay: data.currencyDisplay,
                    })}
                  </span>
                  <span className="ops-inventory-location-card__value-label">
                    Package stock value
                  </span>
                </div>
              )}
            </div>

            {/* Individual Package Capacity Progress Bar */}
            {packageTargetStock != null && (
              <div className="ops-inventory-location-card__card-meter-wrap">
                <div className="ops-inventory-location-card__meter-label-row">
                  <span className="ops-inventory-location-card__meter-label">Storage capacity</span>
                  <span className="ops-inventory-location-card__meter-val">
                    <strong>{packagePercent}%</strong> ({packageOnHand != null ? formatOpsNumber(packageOnHand, data.locale) : 0} / {formatOpsNumber(packageTargetStock, data.locale)} max)
                  </span>
                </div>
                <div
                  className={`ops-inventory-location-card__card-meter ops-inventory-location-card__card-meter--pkg ${
                    packageIsCritical ? "ops-inventory-location-card__card-meter--critical" : packageLowStock ? "ops-inventory-location-card__card-meter--low" : ""
                  }`}
                  aria-label={`${packagePercent} percent of packaging stock capacity`}
                >
                  <span style={{ width: `${Math.min(Math.max(packageRatio * 100, 4), 100)}%` }} />
                </div>
              </div>
            )}

            {/* Thresholds & Restock Footer */}
            <div className="ops-inventory-location-card__card-footer">
              <div className="ops-inventory-location-card__thresholds">
                {renderThreshold("Reorder", packageReorderPoint, "packages")}
                {renderThreshold("Max", packageMaxStockLevel, "packages")}
              </div>
              {packageRestockDate && (
                <span className="ops-inventory-location-card__restock" title={`Last restocked: ${formatOpsDateTime(packageRestockDate, data.locale, data.timeZone)}`}>
                  <AccessTimeOutlinedIcon sx={{ fontSize: 13 }} aria-hidden="true" />
                  <span>Restocked <strong>{formatOpsDateTime(packageRestockDate, data.locale, data.timeZone, { month: "short", day: "numeric", year: "numeric" })}</strong></span>
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Orders & Logistics Throughput */}
      {hasLogisticsActivity && (
        <div className="ops-inventory-location-card__activity" data-test-id={`${testId}-activity`}>
          <div className="ops-inventory-location-card__activity-header">
            <span>Orders & Logistics</span>
          </div>
          <div className="ops-inventory-location-card__activity-grid">
            {pendingPickup != null && (
              <div
                className="ops-inventory-location-card__activity-tile ops-inventory-location-card__activity-tile--pickup"
                title={`${formatOpsNumber(pendingPickup, data.locale)} orders packed and pending carrier pickup`}
                data-test-id={`${testId}-pending-pickup`}
              >
                <div className="ops-inventory-location-card__activity-tile-icon">
                  <OutboxOutlinedIcon sx={{ fontSize: 16 }} aria-hidden="true" />
                </div>
                <div className="ops-inventory-location-card__activity-tile-body">
                  <strong>{formatOpsNumber(pendingPickup, data.locale)}</strong>
                  <span>Pending pickup</span>
                </div>
              </div>
            )}
            {inTransit != null && (
              <div
                className="ops-inventory-location-card__activity-tile ops-inventory-location-card__activity-tile--transit"
                title={`${formatOpsNumber(inTransit, data.locale)} outbound orders in transit to customers`}
                data-test-id={`${testId}-in-transit`}
              >
                <div className="ops-inventory-location-card__activity-tile-icon">
                  <LocalShippingOutlinedIcon sx={{ fontSize: 16 }} aria-hidden="true" />
                </div>
                <div className="ops-inventory-location-card__activity-tile-body">
                  <strong>{formatOpsNumber(inTransit, data.locale)}</strong>
                  <span>In transit</span>
                </div>
              </div>
            )}
            {returnsInTransit != null && (
              <div
                className="ops-inventory-location-card__activity-tile ops-inventory-location-card__activity-tile--returns"
                title={`${formatOpsNumber(returnsInTransit, data.locale)} customer returns in transit back to this location`}
                data-test-id={`${testId}-returns-in-transit`}
              >
                <div className="ops-inventory-location-card__activity-tile-icon">
                  <AssignmentReturnOutlinedIcon sx={{ fontSize: 16 }} aria-hidden="true" />
                </div>
                <div className="ops-inventory-location-card__activity-tile-body">
                  <strong>{formatOpsNumber(returnsInTransit, data.locale)}</strong>
                  <span>Returns in transit</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Contact Information */}
      {(contactName || contactPhone || contactEmail) && (
        <div className="ops-inventory-location-card__contact ops-inventory-card__contact">
          <GridUserDetailsCell
            user={{
              name: contactName,
              phone: contactPhone,
              email: contactEmail,
              countryCode: data.contactCountryCode,
            }}
            showAddress={false}
            testId={`${testId}-contact`}
          />
        </div>
      )}
    </article>
  );
}

export default InventoryLocationCard;
