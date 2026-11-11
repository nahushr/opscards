import { AppLink } from "../Primitives/inputs";
import { OpsPressable } from "../Primitives/inputs";
import { useMemo, useState } from "react";
import { RadioInput } from "../Primitives";
import type { FulfillmentCourier, FulfillmentShipment } from "./FulfillmentTypes";
import { Icon } from "../Content/shared";
import { formatOpsPhoneDisplay } from "../../utils/formatters";

export interface FulfillmentShipmentCardProps<C extends FulfillmentCourier> {
  shipment: FulfillmentShipment<C>;
  index: number;
  currency: string;
  selectedCourier?: C;
  onSelectCourier: (courier: C) => void;
  /** Shows saved rates without implying that the saved shipment can be changed. */
  readOnly?: boolean;
  /** Controls the initial open state; defaults to opening only the first shipment. */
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
  shipment, index, currency, selectedCourier, onSelectCourier, readOnly = false,
  defaultExpanded = index === 0,
}: FulfillmentShipmentCardProps<C>): JSX.Element {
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
          <span className="ops-shipment-card__eyebrow">Shipment {index + 1}</span>
          <strong className="ops-shipment-card__location">{location?.addressNickName || "Pickup location"}</strong>
          <span className="ops-shipment-card__summary-subtitle">
            {selectedCourier
              ? `${selectedCourier.courierName} · ${transitLabel(selectedCourier.estimatedDeliveryDays)}${selectedExpectedDelivery ? ` · Arrives ${selectedExpectedDelivery}` : ""}`
              : "Review packages and choose a courier"}
          </span>
        </span>
        <span className="ops-shipment-card__summary-end">
          <span className="ops-shipment-pill">{shipment.packagesUsed.length} {shipment.packagesUsed.length === 1 ? "package" : "packages"}</span>
          <span className="ops-shipment-pill">{shipment.totalQuantity.toLocaleString()} {shipment.totalQuantity === 1 ? "unit" : "units"}</span>
          <span className="ops-shipment-pill ops-shipment-pill--weight">{shipment.totalWeightKgs.toLocaleString()} kg</span>
          {selectedCourier && <span className="ops-shipment-pill ops-shipment-pill--selected">{money(selectedCourier.rate, currency)}</span>}
          <svg className="ops-shipment-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>
        </span>
      </summary>

      <div className="ops-shipment-card__content">
        <section className="ops-shipment-origin" aria-label="Shipment origin">
          <span className="ops-shipment-origin__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
          </span>
          <div className="ops-shipment-origin__address">
            <span>Ships from</span>
            <strong>{location?.addressNickName || "Pickup location"}</strong>
            <address>{fullAddress}</address>
          </div>
          {(address?.nameOnAddress || address?.phoneOnAddress || address?.emailOnAddress) && (
            <details className="ops-shipment-contact">
              <summary>Contact details</summary>
              <div className="ops-shipment-contact__items">
                {address.nameOnAddress && <span className="ops-shipment-contact__item"><Icon name="user" size={14} /><span>{address.nameOnAddress}</span></span>}
                {address.phoneOnAddress && phone && <AppLink className="ops-shipment-contact__item" href={`tel:${phoneHref}`}>
                  <Icon name="phone" size={14} />
                  {phone.flag && <span className="ops-shipment-contact__flag" role="img" aria-label={`${phone.countryCode} flag`}>{phone.flag}</span>}
                  <span>{phone.display}</span>
                </AppLink>}
                {address.emailOnAddress && <AppLink className="ops-shipment-contact__item" href={`mailto:${address.emailOnAddress}`}>
                  <Icon name="mail" size={14} /><span>{address.emailOnAddress}</span>
                </AppLink>}
              </div>
            </details>
          )}
        </section>

        <div className="ops-shipment-card__grid">
          <section className="ops-shipment-packages" aria-label="Packages and contents">
            <div className="ops-shipment-section-heading">
              <div><h4>Packages &amp; contents</h4></div>
              <span className="ops-shipment-count">{shipment.packagesUsed.length}</span>
            </div>
            {shipment.packagesUsed.length === 0 ? (
              <p className="ops-shipment-empty">No package allocation was returned for this shipment.</p>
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
                          <strong>{box.packageInfo.packageName}</strong>
                          <small>{box.packageInfo.packageType} · {box.quantityUsed} {box.quantityUsed === 1 ? "box" : "boxes"}</small>
                        </span>
                        <span className="ops-shipment-package__totals">
                          <b>{money(box.totalCost, currency)}</b>
                          <small>{packedUnits.toLocaleString()} {packedUnits === 1 ? "unit" : "units"}</small>
                        </span>
                        <svg className="ops-shipment-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>
                      </summary>
                      <div className="ops-shipment-package__content">
                        <div className="ops-shipment-package__facts">
                          {boxDimensions && <span>Dimensions <strong>{boxDimensions}</strong></span>}
                          {box.packageInfo.maxWeight != null && <span>Weight limit <strong>{box.packageInfo.maxWeight} kg</strong></span>}
                          {box.totalWeightKgs != null && <span>Packed weight <strong>{box.totalWeightKgs} kg</strong></span>}
                          <span>Packaging <strong>{money(box.totalCost, currency)}</strong></span>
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
            <p className="ops-shipment-allocation-note">
              {shipment.totalQuantity.toLocaleString()} units allocated across {shipment.packagesUsed.length} {shipment.packagesUsed.length === 1 ? "package" : "packages"}
            </p>
          </section>

          <section className="ops-shipment-rates" aria-label="Available courier rates">
            <div className="ops-shipment-section-heading">
              <div><h4>Available couriers</h4></div>
              <span className="ops-shipment-count">{availableCouriers.length}</span>
            </div>
            {availableCouriers.length === 0 ? (
              <p className="ops-shipment-card__error">No courier options are available for this pickup location and destination.</p>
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
                        <span className="ops-shipment-carrier-mark" aria-hidden="true">{carrierInitials(courier.courierName)}</span>
                      )}
                      <span className="ops-shipment-rate__main">
                        <strong>{courier.courierName}</strong>
                        <small>{courier.courierType}{courier.estimatedDeliveryDays ? ` · ${transitLabel(courier.estimatedDeliveryDays)}` : ""}</small>
                        {courierIndex === 0 && <em>Lowest price</em>}
                      </span>
                      <span className="ops-shipment-rate__price">{money(courier.rate, currency)}</span>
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
                  <div><span>Transit estimate</span><strong>{transitLabel(selectedCourier.estimatedDeliveryDays)}</strong></div>
                  <div><span>Estimated delivery</span><strong>{selectedExpectedDelivery || "Not provided"}</strong></div>
                  {selectedCourier.etd && <p>Carrier estimate: {selectedCourier.etd}</p>}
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
                        {metadataFields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{metadataValue(value)}</dd></div>)}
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
          <span>Packaging <strong>{money(shipment.packagingCost, currency)}</strong></span>
          <span>Shipping <strong>{selectedCourier ? money(selectedCourier.rate, currency) : "Select carrier"}</strong></span>
          <span className="ops-shipment-costs__total">Shipment total <strong>{selectedCourier ? money(shipmentCost, currency) : "Pending"}</strong></span>
        </footer>
        <p className="ops-shipment-costs__note">Shipment total includes packaging and shipping. Product prices and tax are shown in the order summary.</p>
      </div>
    </details>
  );
}

