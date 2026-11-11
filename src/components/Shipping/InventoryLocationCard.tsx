import { OpsText } from "../Primitives/typography";
import { AppLink } from "../Primitives/inputs";
import type { InventoryLocationCardData, OpsCardProps } from "../../types";
import { formatOpsCurrency, formatOpsDateTime, formatOpsNumber, formatOpsPhoneDisplay } from "../../utils/formatters";
import { CardFrame, Eyebrow, Icon, Pill, getStatusTone } from "../Content/shared";

export type InventoryLocationCardProps = OpsCardProps<InventoryLocationCardData>;

export function InventoryLocationCard({ data, ...props }: InventoryLocationCardProps) {
  const unit = data.unitLabel ?? "units";
  const hasReorderPoint = data.reorderPoint != null && Number.isFinite(data.reorderPoint);
  const reorderPoint = hasReorderPoint ? data.reorderPoint : undefined;
  const lowStock = reorderPoint != null && data.onHand <= reorderPoint;
  const targetStock = data.maxStockLevel != null && data.maxStockLevel > 0
    ? data.maxStockLevel
    : reorderPoint != null && reorderPoint > 0
      ? reorderPoint * 2
      : undefined;
  const ratio = targetStock == null ? 0 : Math.min(Math.max(data.onHand, 0) / targetStock, 1);
  const status = data.status === null
    ? undefined
    : data.status ?? (reorderPoint == null ? undefined : lowStock ? "Reorder soon" : "Healthy stock");
  const contactPhone = data.contactPhone?.trim();
  const contactEmail = data.contactEmail?.trim();
  const contactName = data.contactName?.trim();
  const phoneDisplay = contactPhone
    ? formatOpsPhoneDisplay(contactPhone, data.contactCountryCode)
    : undefined;

  return (
    <CardFrame data={data} variant="inventory" ariaLabel={`${data.name} inventory`} {...props}>
      <div className="ops-card__topline">
        <div className="ops-icon-tile ops-icon-tile--sage"><Icon name="map-pin" /></div>
        {status && <Pill tone={getStatusTone(status)} dot>{status}</Pill>}
      </div>
      <div className="ops-inventory-card__heading">
        <div>
          {data.code && <Eyebrow>{data.code}</Eyebrow>}
          <OpsText kind="heading" component="h3">{data.name}</OpsText>
        </div>
        <span className="ops-card__arrow"><Icon name="arrow-up-right" size={17} /></span>
      </div>
      {(data.address || data.city || data.country) && (
        <OpsText kind="body" component="p" className="ops-inventory-card__address"><Icon name="map-pin" size={14} /> {[data.address, data.city, data.country].filter(Boolean).join(", ")}</OpsText>
      )}
      <div className="ops-inventory-card__stock">
        <div className="ops-inventory-card__number"><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{formatOpsNumber(data.onHand, data.locale)}</OpsText><OpsText kind="inherit" component="span"><Icon name="box" size={14} />{unit} on hand</OpsText></div>
        {data.inventoryValue != null && data.currency && <OpsText kind="inherit" component="span" className="ops-inventory-card__value">{formatOpsCurrency(data.inventoryValue, { locale: data.locale, currency: data.currency, currencyDisplay: data.currencyDisplay })}<OpsText kind="caption" component="small">stock value</OpsText></OpsText>}
      </div>
      {targetStock != null && (
        <div className={`ops-stock-meter ${lowStock ? "ops-stock-meter--low" : ""}`} aria-label={`${Math.round(ratio * 100)} percent of stock capacity`}>
          <span style={{ width: `${Math.max(ratio * 100, 7)}%` }} />
        </div>
      )}
      {(reorderPoint != null || data.maxStockLevel != null || data.restockDate) && (
        <div className="ops-inventory-card__meta">
          {reorderPoint != null && <OpsText kind="inherit" component="span"><Icon name="cube" size={14} />Reorder level <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{formatOpsNumber(reorderPoint, data.locale)} {unit}</OpsText></OpsText>}
          {data.maxStockLevel != null && <OpsText kind="inherit" component="span"><Icon name="box" size={14} />Max stock <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{formatOpsNumber(data.maxStockLevel, data.locale)} {unit}</OpsText></OpsText>}
          {data.restockDate && <OpsText kind="inherit" component="span"><Icon name="clock" size={13} />Last restocked <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{formatOpsDateTime(data.restockDate, data.locale, data.timeZone, { month: "short", day: "numeric", year: "numeric" })}</OpsText></OpsText>}
        </div>
      )}
      {(contactName || contactPhone || contactEmail) && (
        <div className="ops-inventory-card__contact">
          {contactName && <OpsText kind="inherit" component="span" className="ops-inventory-card__contact-item"><Icon name="user" size={15} />{contactName}</OpsText>}
          {contactPhone && phoneDisplay && <AppLink className="ops-inventory-card__contact-item" href={data.contactPhoneHref ?? `tel:${contactPhone.replace(/[^+\d]/g, "")}`}><Icon name="phone" size={15} />{phoneDisplay.flag && <OpsText kind="inherit" component="span" className="ops-inventory-card__phone-flag" role="img" aria-label={`${phoneDisplay.countryCode} flag`}>{phoneDisplay.flag}</OpsText>}<OpsText kind="inherit" component="span">{phoneDisplay.display}</OpsText></AppLink>}
          {contactEmail && <AppLink className="ops-inventory-card__contact-item" href={`mailto:${contactEmail}`}><Icon name="mail" size={15} />{contactEmail}</AppLink>}
        </div>
      )}
    </CardFrame>
  );
}
