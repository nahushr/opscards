import { useEffect, useMemo, useRef, useState } from "react";
import type { OpsBaseComponentProps } from "../../models";
import { OpsText } from "../Primitives/typography";
import type { FulfillmentCourier, FulfillmentShipment } from "./utils/FulfillmentTypes";
import {
  AvailableCouriersCard,
  DEFAULT_AVAILABLE_COURIERS_CARD_LABELS,
  money,
  dateLabel,
  transitLabel,
} from "./AvailableCouriersCard";
import type { AvailableCouriersCardLabels } from "./AvailableCouriersCard";
import { ContactDetailsCard } from "../Grid/ContactDetailsCard";
import { formatOpsPhoneDisplay } from "../../utils/formatters";
import { PackageAccordionList } from "../Packaging/PackageAccordionList";
import { ShippingCarrierSetup, type ShippingCarrierConfiguration } from "./ShippingCarrierSetup";

interface FulfillmentShipmentCardBaseProps<C extends FulfillmentCourier> extends OpsBaseComponentProps {
  currency?: string;
  labels?: Partial<FulfillmentShipmentCardLabels>;
  /** Controlled selection. When omitted, the lowest-priced available courier is selected by default. */
  selectedCourier?: C;
  /** Controlled selections for a shipment list. Omit to auto-select each shipment's lowest-priced courier. */
  selectedCouriers?: Array<C | undefined>;
  onSelectCourier: (courier: C, shipmentIndex: number) => void;
  /** Shows saved rates without implying that the saved shipment can be changed. */
  readOnly?: boolean;
  /** Shows only the selected carrier as read-only details, without rate choices or radio controls. */
  selectedCourierOnly?: boolean;
  /** Controls the initial open state for a single shipment or all shipments. */
  defaultExpanded?: boolean;
  /** Controls which package contents start expanded inside each open shipment. */
  defaultExpandedPackages?: boolean | number | string | readonly (number | string)[];
  /** Starting index for a single shipment card. Shipment arrays use their zero-based array index. */
  index?: number;
  /** Loading state while fetching courier rates. */
  loading?: boolean;
  /** Current Shippo token value; kept controlled by the host application. */
  carrierConfiguration?: ShippingCarrierConfiguration;
  onCarrierConfigurationChange?: (configuration: ShippingCarrierConfiguration) => void;
  /** Defaults to false so saved shipment views do not expose credential fields. */
  showCarrierConfiguration?: boolean;
  /** Fetches current rates through the host application's server-side Shippo integration. */
  onGetCarriers?: (
    shipment: FulfillmentShipment<C>,
    configuration?: ShippingCarrierConfiguration,
  ) => Promise<readonly C[]>;
  /** Fetches fresh rates automatically when shipment or Shippo configuration changes. */
  autoFetchCarriers?: boolean;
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
  selectedCourierOnly?: boolean;
  defaultExpanded?: boolean;
  defaultExpandedPackages?: boolean | number | string | readonly (number | string)[];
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
  selectedCarrier?: string;
  noSelectedCarrier?: string;
}

export const DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS: FulfillmentShipmentCardLabels = {
  combinedShipmentTotalAriaLabel: "Combined shipment total",
  shipmentOverview: "Shipment overview",
  shipmentSummaryTemplate: "{shipmentCount} {shipmentLabel} · {packageCount} {packageLabel} · {unitCount} {unitLabel}",
  shipmentSingular: "shipment",
  shipmentPlural: "shipments",
  packageSingular: "package",
  packagePlural: "packages",
  unitSingular: "unit",
  unitPlural: "units",
  allShipmentsTotal: "All shipments total",
  pendingCourierSelection: "Select couriers",
  packagingRateSummaryTemplate: "Packaging {amount} · {selectedCount}/{shipmentCount} couriers selected",
  noShipments: "No shipments allocated yet.",
  shipmentTitleTemplate: "Shipment {number}",
  pickupLocationFallback: "Fulfillment center",
  reviewPackagesAndChooseCourier: "Review packages & choose courier",
  arrivesTemplate: "Arrives {date}",
  summarySeparator: " · ",
  weightUnit: "kg",
  dimensionUnit: "cm",
  shipmentOriginAriaLabel: "Shipment origin details",
  shipsFrom: "Ships from",
  contactDetails: "Contact details",
  phoneFlagTemplate: "{flag} {phone}",
  packagesAndContentsAriaLabel: "Packages and packed contents",
  packagesAndContents: "Packages & contents",
  noPackageAllocation: "No packages assigned to this shipment.",
  boxSingular: "box",
  boxPlural: "boxes",
  dimensions: "Dimensions",
  weightLimit: "Max weight",
  packedWeight: "Packed weight",
  packaging: "Packaging",
  productHeader: "Product",
  variantHeader: "Variant",
  quantityHeader: "Quantity",
  productIdTemplate: "Product #{id}",
  defaultVariant: "Standard",
  packageContentsUnavailable: "Package contents unavailable.",
  allocationSummaryTemplate: "{unitCount} {unitLabel} packed across {packageCount} {packageLabel}",
  shipping: "Shipping",
  selectCarrier: "Select carrier",
  shipmentTotal: "Shipment total",
  pendingShipmentTotal: "Pending carrier selection",
  costNote: "Rates reflect current package dimensions, origin hub, and selected carrier service.",
  pickupAddressUnavailable: "Origin address unavailable.",
  courierLabels: DEFAULT_AVAILABLE_COURIERS_CARD_LABELS,
  selectedCarrier: "Selected carrier",
  noSelectedCarrier: "No carrier selected",
};

const interpolate = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

const shipmentPackageCount = (shipment: FulfillmentShipment<FulfillmentCourier>): number =>
  shipment.packagesUsed.reduce((total, pack) => total + Math.max(0, Math.floor(pack.quantityUsed || 0)), 0);

const lowestRateCourier = <C extends FulfillmentCourier>(couriers: readonly C[] | undefined): C | undefined =>
  couriers
    ?.filter((courier) => courier != null && Number.isFinite(courier.rate) && courier.rate >= 0)
    .reduce<C | undefined>((lowest, courier) => !lowest || courier.rate < lowest.rate ? courier : lowest, undefined);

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
  currency = "USD",
  labels: suppliedLabels,
  selectedCourier,
  selectedCouriers,
  onSelectCourier,
  readOnly = false,
  selectedCourierOnly = false,
  defaultExpanded,
  defaultExpandedPackages,
  loading = false,
  carrierConfiguration,
  onCarrierConfigurationChange,
  showCarrierConfiguration = false,
  onGetCarriers,
  autoFetchCarriers = true,
  className,
  style,
  testId = "fulfillment-shipment-card",
}: FulfillmentShipmentCardProps<C>): JSX.Element {
  const labels: FulfillmentShipmentCardLabels = {
    ...DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS,
    ...suppliedLabels,
    courierLabels: {
      ...DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS.courierLabels,
      ...suppliedLabels?.courierLabels,
      metadata: {
        ...DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS.courierLabels.metadata,
        ...suppliedLabels?.courierLabels?.metadata,
      },
    },
  };
  const isShipmentCollection = shipmentsInput !== undefined || Array.isArray(shipmentInput);
  const shipments = useMemo(() => shipmentsInput ?? (Array.isArray(shipmentInput)
    ? shipmentInput as readonly FulfillmentShipment<C>[]
    : shipmentInput ? [shipmentInput as FulfillmentShipment<C>] : []), [shipmentInput, shipmentsInput]);
  const [fetchedRates, setFetchedRates] = useState<readonly C[][]>();
  const [fetchingRates, setFetchingRates] = useState(false);
  const [internalCouriers, setInternalCouriers] = useState<Array<C | undefined>>([]);
  const lastAutoFetchSignature = useRef<string>();
  const isCourierSelectionControlled = selectedCouriers !== undefined || selectedCourier !== undefined;
  const couriers = selectedCouriers ?? shipments.map((shipment, shipmentIndex) =>
    (shipmentIndex === 0 ? selectedCourier : undefined) ??
      internalCouriers[shipmentIndex] ??
      lowestRateCourier(fetchedRates?.[shipmentIndex] ?? shipment.availableCouriers),
  );
  const handleCourierSelect = (courier: C, selectionIndex: number, callbackIndex = selectionIndex): void => {
    if (!isCourierSelectionControlled) {
      setInternalCouriers((current) => {
        const next = [...current];
        next[selectionIndex] = courier;
        return next;
      });
    }
    onSelectCourier(courier, callbackIndex);
  };
  const refreshRates = async (): Promise<void> => {
    if (!onGetCarriers || shipments.length === 0) return;
    setFetchingRates(true);
    try {
      const rates = await Promise.all(shipments.map(async shipment => {
        try {
          return [...await onGetCarriers(shipment, carrierConfiguration)]
            .filter(rate => rate != null && Number.isFinite(rate.rate) && rate.rate >= 0)
            .sort((first, second) => first.rate - second.rate);
        } catch {
          return [];
        }
      }));
      setFetchedRates(rates);
      rates.forEach((shipmentRates, shipmentIndex) => {
        if (!shipmentRates.length) return;
        const previousRateId = couriers[shipmentIndex]?.providerRateId;
        const selected = shipmentRates.find(rate => rate.providerRateId === previousRateId) ?? lowestRateCourier(shipmentRates);
        if (!isCourierSelectionControlled && selected) {
          setInternalCouriers(current => {
            const next = [...current];
            next[shipmentIndex] = selected;
            return next;
          });
        }
        if (!selected) return;
        onSelectCourier(selected, shipmentIndex);
      });
    } finally {
      setFetchingRates(false);
    }
  };

  const autoFetchSignature = JSON.stringify([
    shipments.map(shipment => [
      shipment.pickupLocation?.pickupLocationId,
      shipment.totalQuantity,
      shipment.totalWeightKgs,
      shipment.packagesUsed.map(pack => [pack.packageInfo.packageId, pack.quantityUsed]),
    ]),
    carrierConfiguration?.shippoApiToken ?? "",
  ]);
  useEffect(() => {
    if (!autoFetchCarriers || readOnly || !onGetCarriers || shipments.length === 0) return;
    if (lastAutoFetchSignature.current === autoFetchSignature) return;
    lastAutoFetchSignature.current = autoFetchSignature;
    setFetchedRates(undefined);
    void refreshRates();
  }, [autoFetchCarriers, readOnly, onGetCarriers, autoFetchSignature, shipments]);

  const displayedShipments = fetchedRates
    ? shipments.map((item, shipmentIndex) => ({ ...item, availableCouriers: fetchedRates[shipmentIndex] ?? [] }))
    : shipments;
  const setup = showCarrierConfiguration && carrierConfiguration && onCarrierConfigurationChange
    ? <ShippingCarrierSetup
      configuration={carrierConfiguration}
      onChange={(configuration) => {
        setFetchedRates(undefined);
        onCarrierConfigurationChange(configuration);
      }}
      onRefreshRates={onGetCarriers ? refreshRates : undefined}
      refreshing={fetchingRates}
    />
    : null;

  if (isShipmentCollection) {
    const totalPackages = shipments.reduce((total, item) => total + shipmentPackageCount(item), 0);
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
      <div
        className={`ops-shipment-list ${className ?? ""}`.trim()}
        style={style}
        data-testid={testId}
        data-test-id={testId}
      >
        {setup}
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
        {displayedShipments.map((item, shipmentIndex) => (
          <FulfillmentShipmentCardItem
            key={`${item.pickupLocation?.pickupLocationId ?? "shipment"}-${shipmentIndex}`}
            shipment={item}
            index={shipmentIndex}
            currency={currency}
            labels={labels}
            selectedCourier={couriers[shipmentIndex]}
            onSelectCourier={(courier) => handleCourierSelect(courier, shipmentIndex)}
            readOnly={readOnly}
            selectedCourierOnly={selectedCourierOnly}
            defaultExpanded={defaultExpanded ?? false}
            defaultExpandedPackages={defaultExpandedPackages}
            loading={loading || fetchingRates}
          />
        ))}
        {shipments.length === 0 && <OpsText kind="body" component="p" className="ops-shipment-list__empty">{labels.noShipments}</OpsText>}
      </div>
    );
  }

  const shipment = displayedShipments[0];
  if (!shipment) return <></>;
  return (
    <div className={className} style={style} data-testid={testId} data-test-id={testId}>
      {setup}
      <FulfillmentShipmentCardItem
        shipment={shipment}
        index={index}
        currency={currency}
        labels={labels}
        selectedCourier={couriers[0]}
        onSelectCourier={(courier) => handleCourierSelect(courier, 0, index)}
        readOnly={readOnly}
        selectedCourierOnly={selectedCourierOnly}
        defaultExpanded={defaultExpanded ?? false}
        defaultExpandedPackages={defaultExpandedPackages}
        loading={loading || fetchingRates}
      />
    </div>
  );
}

function FulfillmentShipmentCardItem<C extends FulfillmentCourier>({
  shipment, index, currency, labels, selectedCourier, onSelectCourier, readOnly = false, selectedCourierOnly = false,
  defaultExpanded = false, defaultExpandedPackages, loading = false,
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
          {shipment.status && (
            <OpsText kind="inherit" component="span" className="ops-shipment-pill" data-test-id={`fulfillment-shipment-${index}-status`}>
              {shipment.status}
            </OpsText>
          )}
          <OpsText kind="inherit" component="span" className="ops-shipment-pill">{shipmentPackageCount(shipment).toLocaleString()} {shipmentPackageCount(shipment) === 1 ? labels.packageSingular : labels.packagePlural}</OpsText>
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
              <div className="ops-shipment-contact__popup">
                <ContactDetailsCard
                  data={{ name: address.nameOnAddress, phone: address.phoneOnAddress, email: address.emailOnAddress, countryCode: phone?.countryCode }}
                  phoneDisplay={phone?.display}
                  phoneHref={phoneHref ? `tel:${phoneHref}` : undefined}
                  phoneCountryCode={phone?.countryCode}
                  phoneFlag={phone?.flag}
                  phoneFlagLabel={phone?.countryCode ? interpolate(labels.phoneFlagTemplate, { countryCode: phone.countryCode }) : undefined}
                  showAddress={false}
                  style={{ width: "100%" }}
                  testId={`fulfillment-shipment-${index}-contact`}
                />
              </div>
            </details>
          )}
        </section>

        {shipment.trackingNumber && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid #d5e6dc",
              backgroundColor: "#f6fbf8",
              fontSize: "0.84rem",
            }}
            data-test-id={`fulfillment-shipment-${index}-tracking`}
          >
            <span style={{ color: "#4a6658", fontWeight: 600 }}>
              Courier tracking number
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
              {shipment.trackingUrl ? (
                <a
                  href={shipment.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontFamily: "monospace", fontWeight: 700, color: "#087d70", textDecoration: "underline" }}
                >
                  {shipment.trackingNumber}
                </a>
              ) : (
                <span style={{ fontFamily: "monospace", fontWeight: 700, color: "#192b31" }}>
                  {shipment.trackingNumber}
                </span>
              )}
            </span>
          </div>
        )}

        <div className="ops-shipment-card__grid">
          <section className="ops-shipment-packages" aria-label={labels.packagesAndContentsAriaLabel}>
            <div className="ops-shipment-section-heading">
              <div><OpsText kind="subtitle" component="h4">{labels.packagesAndContents}</OpsText></div>
              <OpsText kind="inherit" component="span" className="ops-shipment-count">{shipmentPackageCount(shipment)}</OpsText>
            </div>
            <PackageAccordionList
              packages={shipment.packagesUsed}
              productsLookup={shipment.products}
              currency={currency}
              defaultExpanded={defaultExpandedPackages}
              labels={{
                dimensions: labels.dimensions,
                weightLimit: labels.weightLimit,
                packedWeight: labels.packedWeight,
                packaging: labels.packaging,
                productHeader: labels.productHeader,
                variantHeader: labels.variantHeader,
                quantityHeader: labels.quantityHeader,
                boxSingular: labels.boxSingular,
                boxPlural: labels.boxPlural,
                unitSingular: labels.unitSingular,
                unitPlural: labels.unitPlural,
                dimensionUnit: labels.dimensionUnit,
                weightUnit: labels.weightUnit,
                emptyState: labels.noPackageAllocation,
                defaultVariant: labels.defaultVariant,
                productIdTemplate: labels.productIdTemplate,
                packageContentsUnavailable: labels.packageContentsUnavailable,
              }}
            />
            <OpsText kind="body" component="p" className="ops-shipment-allocation-note">
              {interpolate(labels.allocationSummaryTemplate, {
                unitCount: shipment.totalQuantity.toLocaleString(),
                unitLabel: shipment.totalQuantity === 1 ? labels.unitSingular : labels.unitPlural,
                packageCount: shipmentPackageCount(shipment).toLocaleString(),
                packageLabel: shipmentPackageCount(shipment) === 1 ? labels.packageSingular : labels.packagePlural,
              })}
            </OpsText>
          </section>

          <AvailableCouriersCard
            couriers={shipment.availableCouriers}
            selectedCourier={selectedCourier}
            onSelectCourier={onSelectCourier}
            currency={currency}
            labels={labels.courierLabels}
            sortByRate
            title={selectedCourierOnly ? labels.selectedCarrier ?? "Selected carrier" : undefined}
            ariaLabel={selectedCourierOnly ? labels.selectedCarrier ?? "Selected carrier" : undefined}
            emptyMessage={selectedCourierOnly ? labels.noSelectedCarrier ?? "No carrier selected" : undefined}
            name={`fulfillment-courier-${index}`}
            showCount={!selectedCourierOnly}
            readOnly={readOnly}
            selectedOnly={selectedCourierOnly}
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

