import { type KeyboardEvent as ReactKeyboardEvent } from "react";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import NorthEastOutlinedIcon from "@mui/icons-material/NorthEastOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import MailOutlineOutlinedIcon from "@mui/icons-material/MailOutlineOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import { OpsText } from "../Primitives/typography";
import { AppLink } from "../Primitives/inputs";
import { GridChip } from "../Grid/GridChip";
import type { InventoryLocationCardData, OpsCardProps } from "../../types";
import {
  formatOpsCurrency,
  formatOpsDateTime,
  formatOpsNumber,
  formatOpsPhoneDisplay,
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
  const unit = data.unitLabel ?? "units";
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

  const ratio = targetStock == null ? 0 : Math.min(Math.max(data.onHand, 0) / targetStock, 1);

  const status =
    data.status === null
      ? undefined
      : data.status ?? (reorderPoint == null ? undefined : isCritical ? "Critical stock" : lowStock ? "Reorder soon" : "Healthy stock");

  const chipColor = isCritical ? "#b91c1c" : lowStock ? "#b45309" : "#15803d";

  const contactPhone = data.contactPhone?.trim();
  const contactEmail = data.contactEmail?.trim();
  const contactName = data.contactName?.trim();
  const phoneDisplay = contactPhone
    ? formatOpsPhoneDisplay(contactPhone, data.contactCountryCode)
    : undefined;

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
      {/* Topline: Location icon + Status Chip + Action Arrow */}
      <div className="ops-inventory-location-card__topline ops-card__topline">
        <div className="ops-inventory-location-card__topline-left">
          <div className="ops-inventory-location-card__icon-tile ops-icon-tile ops-icon-tile--sage" aria-hidden="true">
            <PlaceOutlinedIcon sx={{ fontSize: 20 }} />
          </div>
          {status && (
            <GridChip
              label={status}
              color={chipColor}
              dot
              testId={`${testId}-status`}
            />
          )}
        </div>
        {isClickable && (
          <span className="ops-inventory-location-card__arrow ops-card__arrow" aria-hidden="true">
            <NorthEastOutlinedIcon sx={{ fontSize: 16 }} />
          </span>
        )}
      </div>

      {/* Heading: Code Eyebrow + Name */}
      <div className="ops-inventory-location-card__heading ops-inventory-card__heading">
        {data.code && (
          <span className="ops-inventory-location-card__eyebrow ops-eyebrow">
            {data.code}
          </span>
        )}
        <OpsText kind="heading" component="h3" className="ops-inventory-location-card__title">
          {data.name}
        </OpsText>
      </div>

      {/* Address */}
      {addressLine && (
        <OpsText kind="body" component="p" className="ops-inventory-location-card__address ops-inventory-card__address">
          <PlaceOutlinedIcon sx={{ fontSize: 15 }} />
          <span>{addressLine}</span>
        </OpsText>
      )}

      {/* Prominent Stock Box */}
      <div className="ops-inventory-location-card__metrics-box ops-inventory-card__stock">
        <div className="ops-inventory-location-card__stock-group ops-inventory-card__number">
          <OpsText kind="body" component="strong" className="ops-inventory-location-card__stock-number" sx={{ fontWeight: 800 }}>
            {formatOpsNumber(data.onHand, data.locale)}
          </OpsText>
          <span className="ops-inventory-location-card__stock-label">
            <AllInboxOutlinedIcon sx={{ fontSize: 15 }} />
            <span>{unit} on hand</span>
          </span>
        </div>

        {data.inventoryValue != null && data.currency && (
          <div className="ops-inventory-location-card__value-group ops-inventory-card__value">
            <span className="ops-inventory-location-card__value-amount">
              {formatOpsCurrency(data.inventoryValue, {
                locale: data.locale,
                currency: data.currency,
                currencyDisplay: data.currencyDisplay,
              })}
            </span>
            <span className="ops-inventory-location-card__value-label">
              stock value
            </span>
          </div>
        )}
      </div>

      {/* Stock Capacity Meter */}
      {targetStock != null && (
        <div
          className={`ops-inventory-location-card__meter ops-stock-meter ${
            isCritical ? "ops-inventory-location-card__meter--critical ops-stock-meter--low" : lowStock ? "ops-inventory-location-card__meter--low ops-stock-meter--low" : ""
          }`}
          aria-label={`${Math.round(ratio * 100)} percent of stock capacity`}
        >
          <span style={{ width: `${Math.max(ratio * 100, 7)}%` }} />
        </div>
      )}

      {/* Key Details / Meta */}
      {(reorderPoint != null || data.maxStockLevel != null || data.restockDate) && (
        <div className="ops-inventory-location-card__meta ops-inventory-card__meta">
          {reorderPoint != null && (
            <span className="ops-inventory-location-card__meta-item">
              <Inventory2OutlinedIcon sx={{ fontSize: 15 }} />
              <span>
                Reorder level <strong>{formatOpsNumber(reorderPoint, data.locale)} {unit}</strong>
              </span>
            </span>
          )}
          {data.maxStockLevel != null && (
            <span className="ops-inventory-location-card__meta-item">
              <AllInboxOutlinedIcon sx={{ fontSize: 15 }} />
              <span>
                Max capacity <strong>{formatOpsNumber(data.maxStockLevel, data.locale)} {unit}</strong>
              </span>
            </span>
          )}
          {data.restockDate && (
            <span className="ops-inventory-location-card__meta-item">
              <AccessTimeOutlinedIcon sx={{ fontSize: 15 }} />
              <span>
                Last restocked <strong>{formatOpsDateTime(data.restockDate, data.locale, data.timeZone, { month: "short", day: "numeric", year: "numeric" })}</strong>
              </span>
            </span>
          )}
        </div>
      )}

      {/* Contact Information */}
      {(contactName || contactPhone || contactEmail) && (
        <div className="ops-inventory-location-card__contact ops-inventory-card__contact">
          {contactName && (
            <span className="ops-inventory-location-card__contact-item ops-inventory-card__contact-item">
              <PersonOutlineOutlinedIcon sx={{ fontSize: 16 }} />
              <span>{contactName}</span>
            </span>
          )}
          {contactPhone && phoneDisplay && (
            <AppLink
              className="ops-inventory-location-card__contact-item ops-inventory-card__contact-item"
              href={data.contactPhoneHref ?? `tel:${contactPhone.replace(/[^+\d]/g, "")}`}
              onClick={(e) => e.stopPropagation()}
            >
              <PhoneOutlinedIcon sx={{ fontSize: 16 }} />
              {phoneDisplay.flag && (
                <span className="ops-inventory-location-card__phone-flag ops-inventory-card__phone-flag" role="img" aria-label={`${phoneDisplay.countryCode} flag`}>
                  {phoneDisplay.flag}
                </span>
              )}
              <span>{phoneDisplay.display}</span>
            </AppLink>
          )}
          {contactEmail && (
            <AppLink
              className="ops-inventory-location-card__contact-item ops-inventory-card__contact-item"
              href={`mailto:${contactEmail}`}
              onClick={(e) => e.stopPropagation()}
            >
              <MailOutlineOutlinedIcon sx={{ fontSize: 16 }} />
              <span>{contactEmail}</span>
            </AppLink>
          )}
        </div>
      )}
    </article>
  );
}

export default InventoryLocationCard;
