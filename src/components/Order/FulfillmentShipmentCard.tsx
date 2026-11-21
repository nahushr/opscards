import { OpsText } from "../Primitives/typography";
import { AppLink } from "../Primitives/inputs";
import type { FulfillmentCourier, FulfillmentShipment } from "./FulfillmentTypes";
import { AvailableCouriersCard, money, dateLabel, transitLabel } from "./AvailableCouriersCard";
import type { AvailableCouriersCardLabels } from "./AvailableCouriersCard";
import { Icon } from "../Content/shared";
import { formatOpsPhoneDisplay } from "../../utils/formatters";
import { GridChip } from "../Grid/GridChip";

interface FulfillmentShipmentCardBaseProps<C extends FulfillmentCourier> {
  currency: string;
  labels: FulfillmentShipmentCardLabels;
  selectedCourier?: C;
  selectedCouriers?: Array<C | undefined>;
  onSelectCourier: (courier: C, shipmentIndex: number) => void;
  /** Shows saved rates without implying that the saved shipment can be changed. */
  readOnly?: boolean;
  /** Controls the initial open state for a single shipment or all shipments. */
  defaultExpanded?: boolean;
  /** Starting index for a single shipment card. Shipment arrays use their zero-based array index. */
  index?: number;
  /** Loading state while fetching courier rates. */
  loading?: boolean;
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
  labels: FulfillmentShipmentCardLabels;
  selectedCourier?: C;
  onSelectCourier: (courier: C) => void;
  readOnly?: boolean;
  defaultExpanded?: boolean;
  loading?: boolean;
}

export interface FulfillmentShipmentCardLabels {
  combinedShipmentTotalAriaLabel: string;
  shipmentOverview: string;
  shipmentSummaryTemplate: string;
  shipmentSingular: string;
  shipmentPlural: string;
  packageSingular: string;
  packagePlural: string;
  unitSingular: string;
  unitPlural: string;
  allShipmentsTotal: string;
  pendingCourierSelection: string;
  packagingRateSummaryTemplate: string;
  noShipments: string;
  shipmentTitleTemplate: string;
  pickupLocationFallback: string;
  reviewPackagesAndChooseCourier: string;
  arrivesTemplate: string;
  summarySeparator: string;
  weightUnit: string;
  dimensionUnit: string;
  shipmentOriginAriaLabel: string;
  shipsFrom: string;
  contactDetails: string;
  phoneFlagTemplate: string;
  packagesAndContentsAriaLabel: string;
  packagesAndContents: string;
  noPackageAllocation: string;
  boxSingular: string;
  boxPlural: string;
  dimensions: string;
  weightLimit: string;
  packedWeight: string;
  packaging: string;
  productHeader: string;
  variantHeader: string;
  quantityHeader: string;
  productIdTemplate: string;
  defaultVariant: string;
  packageContentsUnavailable: string;
  allocationSummaryTemplate: string;
  shipping: string;
  selectCarrier: string;
  shipmentTotal: string;
  pendingShipmentTotal: string;
  costNote: string;
  pickupAddressUnavailable: string;
  courierLabels: AvailableCouriersCardLabels;
}

const interpolate = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

const dimensions = (box: FulfillmentShipment<FulfillmentCourier>["packagesUsed"][number], unit: string): string | undefined => {
  const { length, breadth, height } = box.packageInfo;
  if (length == null || breadth == null || height == null) return undefined;
  return `${length} × ${breadth} × ${height} ${unit}`;
};

const addressText = (address?: FulfillmentShipment<FulfillmentCourier>["pickupLocation"] extends infer L
  ? L extends { address?: infer A } ? A : never : never): string => {
  if (!address) return "";
  return [address.streetAddress, address.streetAddress2, address.streetAddress3,
    [address.city, address.state, address.postalCode].filter(Boolean).join(", "), address.country]
    .filter(Boolean).join(" · ");
};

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
  return aliases[normalized] ?? (/^[a-z]{2}$/u.test(normalized) ? normalized.toUpperCase() : "");
};

export function FulfillmentShipmentCard<C extends FulfillmentCourier>({
  shipment: shipmentInput,
  shipments: shipmentsInput,
  index = 0,
  currency,
  labels,
  selectedCourier,
  selectedCouriers,
  onSelectCourier,
  readOnly = false,
  defaultExpanded,
  loading = false,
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
        <section className="ops-shipment-list__summary" aria-label={labels.combinedShipmentTotalAriaLabel}>
          <div className="ops-shipment-list__summary-meta">
            <OpsText kind="inherit" component="span">{labels.shipmentOverview}</OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{interpolate(labels.shipmentSummaryTemplate, {
              shipmentCount: shipments.length.toLocaleString(),
              shipmentLabel: shipments.length === 1 ? labels.shipmentSingular : labels.shipmentPlural,
              packageCount: totalPackages.toLocaleString(),
              packageLabel: totalPackages === 1 ? labels.packageSingular : labels.packagePlural,
              unitCount: totalUnits.toLocaleString(),
              unitLabel: totalUnits === 1 ? labels.unitSingular : labels.unitPlural,
            })}</OpsText>
          </div>
          <div className="ops-shipment-list__summary-total">
            <OpsText kind="inherit" component="span">{labels.allShipmentsTotal}</OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{allCouriersSelected ? money(packagingTotal + selectedShippingTotal, currency) : labels.pendingCourierSelection}</OpsText>
            {!allCouriersSelected && shipments.length > 0 && (
              <OpsText kind="caption" component="small">{interpolate(labels.packagingRateSummaryTemplate, {
                amount: money(packagingTotal, currency),
                selectedCount: selectedCount.toLocaleString(),
                shipmentCount: shipments.length.toLocaleString(),
              })}</OpsText>
            )}
          </div>
        </section>
        {shipments.map((item, shipmentIndex) => (
          <FulfillmentShipmentCardItem
            key={`${item.pickupLocation?.pickupLocationId ?? "shipment"}-${shipmentIndex}`}
            shipment={item}
            index={shipmentIndex}
            currency={currency}
            labels={labels}
            selectedCourier={couriers[shipmentIndex]}
            onSelectCourier={(courier) => onSelectCourier(courier, shipmentIndex)}
            readOnly={readOnly}
            defaultExpanded={defaultExpanded ?? shipmentIndex === 0}
            loading={loading}
          />
        ))}
        {shipments.length === 0 && <OpsText kind="body" component="p" className="ops-shipment-list__empty">{labels.noShipments}</OpsText>}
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
      labels={labels}
      selectedCourier={couriers[0]}
      onSelectCourier={(courier) => onSelectCourier(courier, index)}
      readOnly={readOnly}
      defaultExpanded={defaultExpanded ?? index === 0}
      loading={loading}
    />
  );
}

function FulfillmentShipmentCardItem<C extends FulfillmentCourier>({
  shipment, index, currency, labels, selectedCourier, onSelectCourier, readOnly = false,
  defaultExpanded = index === 0, loading = false,
}: FulfillmentShipmentCardItemProps<C>): JSX.Element {
  const location = shipment.pickupLocation;
  const address = location?.address;
  const fullAddress = addressText(address) || labels.pickupAddressUnavailable;
  const phone = address?.phoneOnAddress
    ? formatOpsPhoneDisplay(address.phoneOnAddress, phoneCountryHint(address.country))
    : undefined;
  const phoneHref = address?.phoneOnAddress?.replace(/[^+\d]/gu, "");
  const selectedExpectedDelivery = dateLabel(selectedCourier?.edd);
  const shipmentCost = shipment.packagingCost + (selectedCourier?.rate ?? 0);

  return (
    <details className="ops-shipment-card" data-test-id={`fulfillment-shipment-${index}`} open={defaultExpanded}>
      <summary className="ops-shipment-card__summary">
        <span className="ops-shipment-card__summary-main">
          <OpsText kind="inherit" component="span" className="ops-shipment-card__eyebrow">{interpolate(labels.shipmentTitleTemplate, { number: index + 1 })}</OpsText>
          <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} className="ops-shipment-card__location">{location?.addressNickName || labels.pickupLocationFallback}</OpsText>
          <OpsText kind="inherit" component="span" className="ops-shipment-card__summary-subtitle">
            {selectedCourier
              ? `${selectedCourier.courierName}${labels.summarySeparator}${transitLabel(selectedCourier.estimatedDeliveryDays, labels.courierLabels)}${selectedExpectedDelivery ? `${labels.summarySeparator}${interpolate(labels.arrivesTemplate, { date: selectedExpectedDelivery })}` : ""}`
              : labels.reviewPackagesAndChooseCourier}
          </OpsText>
        </span>
        <span className="ops-shipment-card__summary-end">
          <OpsText kind="inherit" component="span" className="ops-shipment-pill">{shipment.packagesUsed.length.toLocaleString()} {shipment.packagesUsed.length === 1 ? labels.packageSingular : labels.packagePlural}</OpsText>
          <OpsText kind="inherit" component="span" className="ops-shipment-pill">{shipment.totalQuantity.toLocaleString()} {shipment.totalQuantity === 1 ? labels.unitSingular : labels.unitPlural}</OpsText>
          <OpsText kind="inherit" component="span" className="ops-shipment-pill ops-shipment-pill--weight">{shipment.totalWeightKgs.toLocaleString()} {labels.weightUnit}</OpsText>
          {selectedCourier && <OpsText kind="inherit" component="span" className="ops-shipment-pill ops-shipment-pill--selected">{money(selectedCourier.rate, currency)}</OpsText>}
          <svg className="ops-shipment-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>
        </span>
      </summary>

      <div className="ops-shipment-card__content">
        <section className="ops-shipment-origin" aria-label={labels.shipmentOriginAriaLabel}>
          <span className="ops-shipment-origin__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
          </span>
          <div className="ops-shipment-origin__address">
            <OpsText kind="inherit" component="span">{labels.shipsFrom}</OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{location?.addressNickName || labels.pickupLocationFallback}</OpsText>
            <address>{fullAddress}</address>
          </div>
          {(address?.nameOnAddress || address?.phoneOnAddress || address?.emailOnAddress) && (
            <details className="ops-shipment-contact">
              <summary>{labels.contactDetails}</summary>
              <div className="ops-shipment-contact__items">
                {address.nameOnAddress && <span className="ops-shipment-contact__item"><Icon name="user" size={14} /><OpsText kind="inherit" component="span">{address.nameOnAddress}</OpsText></span>}
                {address.phoneOnAddress && phone && <AppLink className="ops-shipment-contact__item" href={`tel:${phoneHref}`}>
                  <Icon name="phone" size={14} />
                  {phone.flag && <OpsText kind="inherit" component="span" className="ops-shipment-contact__flag" role="img" aria-label={interpolate(labels.phoneFlagTemplate, { countryCode: phone.countryCode ?? "" })}>{phone.flag}</OpsText>}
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
          <section className="ops-shipment-packages" aria-label={labels.packagesAndContentsAriaLabel}>
            <div className="ops-shipment-section-heading">
              <div><OpsText kind="subtitle" component="h4">{labels.packagesAndContents}</OpsText></div>
              <OpsText kind="inherit" component="span" className="ops-shipment-count">{shipment.packagesUsed.length}</OpsText>
            </div>
            {shipment.packagesUsed.length === 0 ? (
              <OpsText kind="body" component="p" className="ops-shipment-empty">{labels.noPackageAllocation}</OpsText>
            ) : (
              <div className="ops-shipment-package-list">
                {shipment.packagesUsed.map((box, boxIndex) => {
                  const packageLines = box.productDetails?.map(detail => {
                    const product = shipment.products.find(item => item.product.productId === detail.productId
                      && (detail.productVariantId == null || (item.productVariantId ?? item.variant?.productVariantId) === detail.productVariantId));
                    return { detail, product };
                  }) ?? [];
                  const packedUnits = packageLines.reduce((sum, line) => sum + line.detail.quantity, 0);
                  const boxDimensions = dimensions(box, labels.dimensionUnit);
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
                            <OpsText kind="caption" component="small">{box.quantityUsed.toLocaleString()} {box.quantityUsed === 1 ? labels.boxSingular : labels.boxPlural}</OpsText>
                          </span>
                        </span>
                        <span className="ops-shipment-package__totals">
                          <b>{money(box.totalCost, currency)}</b>
                          <OpsText kind="caption" component="small">{packedUnits.toLocaleString()} {packedUnits === 1 ? labels.unitSingular : labels.unitPlural}</OpsText>
                        </span>
                        <svg className="ops-shipment-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>
                      </summary>
                      <div className="ops-shipment-package__content">
                        <div className="ops-shipment-package__facts">
                          {boxDimensions && <OpsText kind="inherit" component="span">{labels.dimensions} <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{boxDimensions}</OpsText></OpsText>}
                          {box.packageInfo.maxWeight != null && <OpsText kind="inherit" component="span">{labels.weightLimit} <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{box.packageInfo.maxWeight} {labels.weightUnit}</OpsText></OpsText>}
                          {box.totalWeightKgs != null && <OpsText kind="inherit" component="span">{labels.packedWeight} <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{box.totalWeightKgs} {labels.weightUnit}</OpsText></OpsText>}
                          <OpsText kind="inherit" component="span">{labels.packaging} <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{money(box.totalCost, currency)}</OpsText></OpsText>
                        </div>
                        <div className="ops-shipment-package__table-wrap">
                          <table className="ops-shipment-package__table">
                            <thead><tr><th>{labels.productHeader}</th><th>{labels.variantHeader}</th><th>{labels.quantityHeader}</th></tr></thead>
                            <tbody>
                              {packageLines.length > 0 ? packageLines.map(({ detail, product }, lineIndex) => (
                                <tr key={`${detail.productId}-${detail.productVariantId ?? "legacy"}-${lineIndex}`}>
                                  <td>{product?.product.title || interpolate(labels.productIdTemplate, { id: detail.productId })}</td>
                                  <td>{product?.variant?.sizeLabel || labels.defaultVariant}</td>
                                  <td>{detail.quantity.toLocaleString()}</td>
                                </tr>
                              )) : <tr><td colSpan={3}>{labels.packageContentsUnavailable}</td></tr>}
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
              {interpolate(labels.allocationSummaryTemplate, {
                unitCount: shipment.totalQuantity.toLocaleString(),
                unitLabel: shipment.totalQuantity === 1 ? labels.unitSingular : labels.unitPlural,
                packageCount: shipment.packagesUsed.length.toLocaleString(),
                packageLabel: shipment.packagesUsed.length === 1 ? labels.packageSingular : labels.packagePlural,
              })}
            </OpsText>
          </section>

          <AvailableCouriersCard
            couriers={shipment.availableCouriers}
            selectedCourier={selectedCourier}
            onSelectCourier={onSelectCourier}
            currency={currency}
            labels={labels.courierLabels}
            name={`fulfillment-courier-${index}`}
            readOnly={readOnly}
            loading={loading}
            dataTestId={`fulfillment-couriers-${index}`}
          />
        </div>

        <footer className="ops-shipment-costs">
          <OpsText kind="inherit" component="span">{labels.packaging} <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{money(shipment.packagingCost, currency)}</OpsText></OpsText>
          <OpsText kind="inherit" component="span">{labels.shipping} <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{selectedCourier ? money(selectedCourier.rate, currency) : labels.selectCarrier}</OpsText></OpsText>
          <OpsText kind="inherit" component="span" className="ops-shipment-costs__total">{labels.shipmentTotal} <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{selectedCourier ? money(shipmentCost, currency) : labels.pendingShipmentTotal}</OpsText></OpsText>
        </footer>
        <OpsText kind="body" component="p" className="ops-shipment-costs__note">{labels.costNote}</OpsText>
      </div>
    </details>
  );
}

