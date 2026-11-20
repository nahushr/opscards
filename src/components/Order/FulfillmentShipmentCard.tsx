import { OpsText } from "../Primitives/typography";
import { AppLink } from "../Primitives/inputs";
import { OpsPressable } from "../Primitives/inputs";
import { useMemo, useState } from "react";
import { RadioInput } from "../Primitives";
import type { FulfillmentCourier, FulfillmentShipment } from "./FulfillmentTypes";
import { Icon } from "../Content/shared";
import { formatOpsPhoneDisplay } from "../../utils/formatters";
import { GridChip } from "../Grid/GridChip";

interface FulfillmentShipmentCardBaseProps<C extends FulfillmentCourier> {
  currency: string;
  selectedCourier?: C;
  selectedCouriers?: Array<C | undefined>;
  onSelectCourier: (courier: C, shipmentIndex: number) => void;
  /** Shows saved rates without implying that the saved shipment can be changed. */
  readOnly?: boolean;
  /** Controls the initial open state for a single shipment or all shipments. */
  defaultExpanded?: boolean;
  /** Starting index for a single shipment card. Shipment arrays use their zero-based array index. */
  index?: number;
}

export type FulfillmentShipmentCardProps<C extends FulfillmentCourier> =
  FulfillmentShipmentCardBaseProps<C> & (
    | { shipment: FulfillmentShipment<C> | readonly FulfillmentShipment<C>[]; shipments?: never }
    | { shipments: readonly FulfillmentShipment<C>[]; shipment?: never }
  );

interface FulfillmentShipmentCardItemProps<C extends FulfillmentCourier> {
  shipment: FulfillmentShipment<C>;
  index: number;
  currency: string;
  selectedCourier?: C;
  onSelectCourier: (courier: C) => void;
  readOnly?: boolean;
  defaultExpanded?: boolean;
}

const money = (amount: number, currency: string): string => new Intl.NumberFormat(undefined, {
  style: "currency", currency, maximumFractionDigits: 2,
}).format(amount);

const dateLabel = (value?: string): string | undefined => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
};

const transitLabel = (value?: string): string => {
  if (!value) return "Delivery estimate unavailable";
  const normalized = value.trim();
  if (/^\d+(?:\.\d+)?$/.test(normalized)) {
    return `${normalized} ${Number(normalized) === 1 ? "day" : "days"}`;
  }
  const range = normalized.match(/^(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)$/);
  if (range) return `${range[1]}–${range[2]} days`;
  return normalized;
};

const dimensions = (box: FulfillmentShipment<FulfillmentCourier>["packagesUsed"][number]): string | undefined => {
  const { length, breadth, height } = box.packageInfo;
  if (length == null || breadth == null || height == null) return undefined;
  return `${length} × ${breadth} × ${height} cm`;
};

const addressText = (address?: FulfillmentShipment<FulfillmentCourier>["pickupLocation"] extends infer L
  ? L extends { address?: infer A } ? A : never : never): string => {
  if (!address) return "Pickup address unavailable";
  return [address.streetAddress, address.streetAddress2, address.streetAddress3,
    [address.city, address.state, address.postalCode].filter(Boolean).join(", "), address.country]
    .filter(Boolean).join(" · ");
};

const providerMetadata = (courier: FulfillmentCourier): unknown => ({
  ...courier,
  ...(courier.courierOption ?? {}),
});

const metadataValue = (value: unknown): string => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
};

const carrierInitials = (name: string): string => name
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map(part => part.charAt(0))
  .join("")
  .toUpperCase();

const phoneCountryHint = (country?: string): string => {
  const normalized = country?.trim().toLowerCase() ?? "";
  const aliases: Record<string, string> = {
    us: "US",
    usa: "US",
    "united states": "US",
    "united states of america": "US",
    india: "IN",
    in: "IN",
    canada: "CA",
    ca: "CA",
    "united kingdom": "GB",
    uk: "GB",
    gb: "GB",
    australia: "AU",
    au: "AU",
    "new zealand": "NZ",
    nz: "NZ",
  };
  return aliases[normalized] ?? (/^[a-z]{2}$/u.test(normalized) ? normalized.toUpperCase() : "US");
};

export function FulfillmentShipmentCard<C extends FulfillmentCourier>({
  shipment: shipmentInput,
  shipments: shipmentsInput,
  index = 0,
  currency,
  selectedCourier,
  selectedCouriers,
  onSelectCourier,
  readOnly = false,
  defaultExpanded,
}: FulfillmentShipmentCardProps<C>): JSX.Element {
  const isShipmentCollection = shipmentsInput !== undefined || Array.isArray(shipmentInput);
  const shipments = shipmentsInput ?? (Array.isArray(shipmentInput)
    ? shipmentInput as readonly FulfillmentShipment<C>[]
    : shipmentInput ? [shipmentInput as FulfillmentShipment<C>] : []);
  const couriers = selectedCouriers ?? shipments.map((_, shipmentIndex) =>
    shipmentIndex === 0 ? selectedCourier : undefined,
  );

  if (isShipmentCollection) {
    const totalPackages = shipments.reduce((total, item) => total + item.packagesUsed.length, 0);
    const totalUnits = shipments.reduce((total, item) => total + item.totalQuantity, 0);
    const packagingTotal = shipments.reduce((total, item) => total + item.packagingCost, 0);
    const selectedShippingTotal = shipments.reduce((total, _item, shipmentIndex) =>
      total + (couriers[shipmentIndex]?.rate ?? 0), 0,
    );
    const selectedCount = shipments.reduce((total, _item, shipmentIndex) =>
      total + (couriers[shipmentIndex] ? 1 : 0), 0,
    );
    const allCouriersSelected = shipments.length > 0 && selectedCount === shipments.length;

    return (
      <div className="ops-shipment-list" data-test-id="fulfillment-shipments">
        <section className="ops-shipment-list__summary" aria-label="Combined shipment total">
          <div className="ops-shipment-list__summary-meta">
            <OpsText kind="inherit" component="span">Shipment overview</OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{shipments.length} {shipments.length === 1 ? "shipment" : "shipments"} · {totalPackages} {totalPackages === 1 ? "package" : "packages"} · {totalUnits.toLocaleString()} {totalUnits === 1 ? "unit" : "units"}</OpsText>
          </div>
          <div className="ops-shipment-list__summary-total">
            <OpsText kind="inherit" component="span">All shipments total</OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{allCouriersSelected ? money(packagingTotal + selectedShippingTotal, currency) : "Pending courier selection"}</OpsText>
            {!allCouriersSelected && shipments.length > 0 && (
              <OpsText kind="caption" component="small">{money(packagingTotal, currency)} packaging · {selectedCount} of {shipments.length} shipping rates selected</OpsText>
            )}
          </div>
        </section>
        {shipments.map((item, shipmentIndex) => (
          <FulfillmentShipmentCardItem
            key={`${item.pickupLocation?.pickupLocationId ?? "shipment"}-${shipmentIndex}`}
            shipment={item}
            index={shipmentIndex}
            currency={currency}
            selectedCourier={couriers[shipmentIndex]}
            onSelectCourier={(courier) => onSelectCourier(courier, shipmentIndex)}
            readOnly={readOnly}
            defaultExpanded={defaultExpanded ?? shipmentIndex === 0}
          />
        ))}
        {shipments.length === 0 && <OpsText kind="body" component="p" className="ops-shipment-list__empty">No shipments are available.</OpsText>}
      </div>
    );
  }

  const shipment = shipments[0];
  if (!shipment) return <></>;
  return (
    <FulfillmentShipmentCardItem
      shipment={shipment}
      index={index}
      currency={currency}
      selectedCourier={couriers[0]}
      onSelectCourier={(courier) => onSelectCourier(courier, index)}
      readOnly={readOnly}
      defaultExpanded={defaultExpanded ?? index === 0}
    />
  );
}

function FulfillmentShipmentCardItem<C extends FulfillmentCourier>({
  shipment, index, currency, selectedCourier, onSelectCourier, readOnly = false,
  defaultExpanded = index === 0,
}: FulfillmentShipmentCardItemProps<C>): JSX.Element {
  const [showAllRates, setShowAllRates] = useState(false);
  const [metadataTab, setMetadataTab] = useState<"overview" | "raw">("overview");
  const availableCouriers = useMemo(
    () => [...(shipment.availableCouriers ?? [])].filter(courier => Number.isFinite(courier.rate) && courier.rate >= 0)
      .sort((first, second) => first.rate - second.rate),
    [shipment.availableCouriers],
  );
  const visibleCouriers = showAllRates ? availableCouriers : availableCouriers.slice(0, 3);
  const location = shipment.pickupLocation;
  const address = location?.address;
  const fullAddress = addressText(address);
  const phone = address?.phoneOnAddress
    ? formatOpsPhoneDisplay(address.phoneOnAddress, phoneCountryHint(address.country))
    : undefined;
  const phoneHref = address?.phoneOnAddress?.replace(/[^+\d]/gu, "");
  const selectedExpectedDelivery = dateLabel(selectedCourier?.edd);
  const selectedMetadata = selectedCourier ? providerMetadata(selectedCourier) : {};
  const metadataFields: Array<[string, unknown]> = [];
  if (selectedCourier) {
    const fields: Array<[string, unknown]> = [
      ["Carrier", selectedCourier.courierName],
      ["Service", selectedCourier.courierType],
      ["Rate", money(selectedCourier.rate, currency)],
      ["Provider rate ID", selectedCourier.providerRateId],
      ["Transit estimate", transitLabel(selectedCourier.estimatedDeliveryDays)],
      ["Estimated delivery", selectedExpectedDelivery],
      ["Chargeable weight", selectedCourier.chargeWeight == null ? undefined : `${selectedCourier.chargeWeight} kg`],
      ["Service mode", selectedCourier.isSurface == null ? undefined : selectedCourier.isSurface ? "Surface" : "Air"],
      ["Zone", selectedCourier.zone],
      ["Rating", selectedCourier.rating],
      ["Delivery performance", selectedCourier.deliveryPerformance],
      ["Pickup performance", selectedCourier.pickupPerformance],
      ["Tracking", selectedCourier.realtimeTracking],
      ["Proof of delivery", selectedCourier.podAvailable],
    ];
    metadataFields.push(...fields.filter(([, value]) => value !== undefined && value !== ""));
  }
  const shipmentCost = shipment.packagingCost + (selectedCourier?.rate ?? 0);

  return (
    <details className="ops-shipment-card" data-test-id={`fulfillment-shipment-${index}`} open={defaultExpanded}>
      <summary className="ops-shipment-card__summary">
        <span className="ops-shipment-card__summary-main">
          <OpsText kind="inherit" component="span" className="ops-shipment-card__eyebrow">Shipment {index + 1}</OpsText>
          <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} className="ops-shipment-card__location">{location?.addressNickName || "Pickup location"}</OpsText>
          <OpsText kind="inherit" component="span" className="ops-shipment-card__summary-subtitle">
            {selectedCourier
              ? `${selectedCourier.courierName} · ${transitLabel(selectedCourier.estimatedDeliveryDays)}${selectedExpectedDelivery ? ` · Arrives ${selectedExpectedDelivery}` : ""}`
              : "Review packages and choose a courier"}
          </OpsText>
        </span>
        <span className="ops-shipment-card__summary-end">
          <OpsText kind="inherit" component="span" className="ops-shipment-pill">{shipment.packagesUsed.length} {shipment.packagesUsed.length === 1 ? "package" : "packages"}</OpsText>
          <OpsText kind="inherit" component="span" className="ops-shipment-pill">{shipment.totalQuantity.toLocaleString()} {shipment.totalQuantity === 1 ? "unit" : "units"}</OpsText>
          <OpsText kind="inherit" component="span" className="ops-shipment-pill ops-shipment-pill--weight">{shipment.totalWeightKgs.toLocaleString()} kg</OpsText>
          {selectedCourier && <OpsText kind="inherit" component="span" className="ops-shipment-pill ops-shipment-pill--selected">{money(selectedCourier.rate, currency)}</OpsText>}
          <svg className="ops-shipment-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>
        </span>
      </summary>

      <div className="ops-shipment-card__content">
        <section className="ops-shipment-origin" aria-label="Shipment origin">
          <span className="ops-shipment-origin__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
          </span>
          <div className="ops-shipment-origin__address">
            <OpsText kind="inherit" component="span">Ships from</OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{location?.addressNickName || "Pickup location"}</OpsText>
            <address>{fullAddress}</address>
          </div>
          {(address?.nameOnAddress || address?.phoneOnAddress || address?.emailOnAddress) && (
            <details className="ops-shipment-contact">
              <summary>Contact details</summary>
              <div className="ops-shipment-contact__items">
                {address.nameOnAddress && <span className="ops-shipment-contact__item"><Icon name="user" size={14} /><OpsText kind="inherit" component="span">{address.nameOnAddress}</OpsText></span>}
                {address.phoneOnAddress && phone && <AppLink className="ops-shipment-contact__item" href={`tel:${phoneHref}`}>
                  <Icon name="phone" size={14} />
                  {phone.flag && <OpsText kind="inherit" component="span" className="ops-shipment-contact__flag" role="img" aria-label={`${phone.countryCode} flag`}>{phone.flag}</OpsText>}
                  <OpsText kind="inherit" component="span">{phone.display}</OpsText>
                </AppLink>}
                {address.emailOnAddress && <AppLink className="ops-shipment-contact__item" href={`mailto:${address.emailOnAddress}`}>
                  <Icon name="mail" size={14} /><OpsText kind="inherit" component="span">{address.emailOnAddress}</OpsText>
                </AppLink>}
              </div>
            </details>
          )}
        </section>

        <div className="ops-shipment-card__grid">
          <section className="ops-shipment-packages" aria-label="Packages and contents">
            <div className="ops-shipment-section-heading">
              <div><OpsText kind="subtitle" component="h4">Packages &amp; contents</OpsText></div>
              <OpsText kind="inherit" component="span" className="ops-shipment-count">{shipment.packagesUsed.length}</OpsText>
            </div>
            {shipment.packagesUsed.length === 0 ? (
              <OpsText kind="body" component="p" className="ops-shipment-empty">No package allocation was returned for this shipment.</OpsText>
            ) : (
              <div className="ops-shipment-package-list">
                {shipment.packagesUsed.map((box, boxIndex) => {
                  const packageLines = box.productDetails?.map(detail => {
                    const product = shipment.products.find(item => item.product.productId === detail.productId
                      && (detail.productVariantId == null || (item.productVariantId ?? item.variant?.productVariantId) === detail.productVariantId));
                    return { detail, product };
                  }) ?? [];
                  const packedUnits = packageLines.reduce((sum, line) => sum + line.detail.quantity, 0);
                  const boxDimensions = dimensions(box);
                  return (
                    <details className="ops-shipment-package" key={`${box.packageInfo.packageId}-${boxIndex}`}>
                      <summary>
                        <span className="ops-shipment-package__icon" aria-hidden="true">
                          <svg viewBox="0 0 24 24"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12v9" /></svg>
                        </span>
                        <span className="ops-shipment-package__main">
                          <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{box.packageInfo.packageName}</OpsText>
                          <span className="ops-shipment-package__meta">
                            {box.packageInfo.packageType && (
                              <GridChip
                                label={box.packageInfo.packageType}
                                tone={/fragile/i.test(box.packageInfo.packageType) ? "rose" : "slate"}
                                variant="soft"
                                size="small"
                                title={box.packageInfo.packageType}
                              />
                            )}
                            <OpsText kind="caption" component="small">{box.quantityUsed} {box.quantityUsed === 1 ? "box" : "boxes"}</OpsText>
                          </span>
                        </span>
                        <span className="ops-shipment-package__totals">
                          <b>{money(box.totalCost, currency)}</b>
                          <OpsText kind="caption" component="small">{packedUnits.toLocaleString()} {packedUnits === 1 ? "unit" : "units"}</OpsText>
                        </span>
                        <svg className="ops-shipment-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>
                      </summary>
                      <div className="ops-shipment-package__content">
                        <div className="ops-shipment-package__facts">
                          {boxDimensions && <OpsText kind="inherit" component="span">Dimensions <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{boxDimensions}</OpsText></OpsText>}
                          {box.packageInfo.maxWeight != null && <OpsText kind="inherit" component="span">Weight limit <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{box.packageInfo.maxWeight} kg</OpsText></OpsText>}
                          {box.totalWeightKgs != null && <OpsText kind="inherit" component="span">Packed weight <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{box.totalWeightKgs} kg</OpsText></OpsText>}
                          <OpsText kind="inherit" component="span">Packaging <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{money(box.totalCost, currency)}</OpsText></OpsText>
                        </div>
                        <div className="ops-shipment-package__table-wrap">
                          <table className="ops-shipment-package__table">
                            <thead><tr><th>Product</th><th>Variant</th><th>Qty</th></tr></thead>
                            <tbody>
                              {packageLines.length > 0 ? packageLines.map(({ detail, product }, lineIndex) => (
                                <tr key={`${detail.productId}-${detail.productVariantId ?? "legacy"}-${lineIndex}`}>
                                  <td>{product?.product.title || `Product ${detail.productId}`}</td>
                                  <td>{product?.variant?.sizeLabel || "Default"}</td>
                                  <td>{detail.quantity.toLocaleString()}</td>
                                </tr>
                              )) : <tr><td colSpan={3}>Package contents are unavailable.</td></tr>}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </details>
                  );
                })}
              </div>
            )}
            <OpsText kind="body" component="p" className="ops-shipment-allocation-note">
              {shipment.totalQuantity.toLocaleString()} units allocated across {shipment.packagesUsed.length} {shipment.packagesUsed.length === 1 ? "package" : "packages"}
            </OpsText>
          </section>

          <section className="ops-shipment-rates" aria-label="Available courier rates">
            <div className="ops-shipment-section-heading">
              <div><OpsText kind="subtitle" component="h4">Available couriers</OpsText></div>
              <OpsText kind="inherit" component="span" className="ops-shipment-count">{availableCouriers.length}</OpsText>
            </div>
            {availableCouriers.length === 0 ? (
              <OpsText kind="body" component="p" className="ops-shipment-card__error">No courier options are available for this pickup location and destination.</OpsText>
            ) : (
              <fieldset className="ops-shipment-rate-list" disabled={readOnly}>
                <legend className="ops-shipment-visually-hidden">{readOnly ? "Saved courier rates" : `Choose a courier for shipment ${index + 1}`}</legend>
                {visibleCouriers.map((courier, courierIndex) => {
                  const isSelected = selectedCourier === courier || (selectedCourier?.courierCompanyId === courier.courierCompanyId
                    && selectedCourier?.providerRateId === courier.providerRateId);
                  return (
                    <label className={`ops-shipment-rate${isSelected ? " is-selected" : ""}`} key={`${courier.courierCompanyId}-${courier.providerRateId ?? courierIndex}`}>
                      <RadioInput checked={isSelected} disabled={readOnly} onChange={() => onSelectCourier(courier)}
                        name={`fulfillment-courier-${index}`}
                        inputProps={{ "aria-label": `${courier.courierName} ${courier.courierType}, ${money(courier.rate, currency)}` }} />
                      {courier.providerImage ? (
                        <img className="ops-shipment-carrier-logo" src={courier.providerImage} alt="" loading="lazy" />
                      ) : (
                        <OpsText kind="inherit" component="span" className="ops-shipment-carrier-mark" aria-hidden="true">{carrierInitials(courier.courierName)}</OpsText>
                      )}
                      <span className="ops-shipment-rate__main">
                        <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{courier.courierName}</OpsText>
                        <OpsText kind="caption" component="small">{courier.courierType}{courier.estimatedDeliveryDays ? ` · ${transitLabel(courier.estimatedDeliveryDays)}` : ""}</OpsText>
                        {courierIndex === 0 && <em>Lowest price</em>}
                      </span>
                      <OpsText kind="inherit" component="span" className="ops-shipment-rate__price">{money(courier.rate, currency)}</OpsText>
                    </label>
                  );
                })}
                {availableCouriers.length > 3 && (
                  <OpsPressable className="ops-shipment-more-rates" type="button" data-test-id={`fulfillment-more-rates-${index}`}
                    aria-expanded={showAllRates} onClick={() => setShowAllRates(value => !value)}>
                    {showAllRates ? "Show fewer services" : `Show all ${availableCouriers.length} services`}
                  </OpsPressable>
                )}
              </fieldset>
            )}
            {selectedCourier && (
              <>
                <div className="ops-shipment-delivery-estimate">
                  <div><OpsText kind="inherit" component="span">Transit estimate</OpsText><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{transitLabel(selectedCourier.estimatedDeliveryDays)}</OpsText></div>
                  <div><OpsText kind="inherit" component="span">Estimated delivery</OpsText><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{selectedExpectedDelivery || "Not provided"}</OpsText></div>
                  {selectedCourier.etd && <OpsText kind="body" component="p">Carrier estimate: {selectedCourier.etd}</OpsText>}
                </div>
                <details className="ops-shipment-metadata">
                  <summary>Courier details &amp; full metadata <svg className="ops-shipment-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg></summary>
                  <div className="ops-shipment-metadata__content">
                    <div className="ops-shipment-metadata__tabs" role="tablist" aria-label={`Courier information for shipment ${index + 1}`}>
                      <OpsPressable type="button" role="tab" aria-selected={metadataTab === "overview"} data-test-id={`fulfillment-metadata-overview-${index}`}
                        onClick={() => setMetadataTab("overview")}>Overview</OpsPressable>
                      <OpsPressable type="button" role="tab" aria-selected={metadataTab === "raw"} data-test-id={`fulfillment-metadata-raw-${index}`}
                        onClick={() => setMetadataTab("raw")}>Raw metadata</OpsPressable>
                    </div>
                    {metadataTab === "overview" ? (
                      <dl className="ops-shipment-metadata__list">
                        {metadataFields.map(([label, value]) => <div key={label}><OpsText kind="overline" component="dt">{label}</OpsText><OpsText kind="body" component="dd">{metadataValue(value)}</OpsText></div>)}
                      </dl>
                    ) : (
                      <pre className="ops-shipment-metadata__raw">{JSON.stringify(selectedMetadata, null, 2) ?? "No provider metadata was returned."}</pre>
                    )}
                  </div>
                </details>
              </>
            )}
          </section>
        </div>

        <footer className="ops-shipment-costs">
          <OpsText kind="inherit" component="span">Packaging <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{money(shipment.packagingCost, currency)}</OpsText></OpsText>
          <OpsText kind="inherit" component="span">Shipping <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{selectedCourier ? money(selectedCourier.rate, currency) : "Select carrier"}</OpsText></OpsText>
          <OpsText kind="inherit" component="span" className="ops-shipment-costs__total">Shipment total <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{selectedCourier ? money(shipmentCost, currency) : "Pending"}</OpsText></OpsText>
        </footer>
        <OpsText kind="body" component="p" className="ops-shipment-costs__note">Shipment total includes packaging and shipping. Product prices and tax are shown in the order summary.</OpsText>
      </div>
    </details>
  );
}

