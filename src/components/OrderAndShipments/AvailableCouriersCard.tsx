import { useId, useMemo, useState, type ReactNode } from "react";
import { OpsText } from "../Primitives/typography";
import { RadioInput, PolyFormButton } from "../Primitives";
import { TableAsJson, type TableAsJsonLabels } from "../Grid/TableAsJson";
import type { FulfillmentCourier } from "./utils/FulfillmentTypes";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";

const interpolateTemplate = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

export interface AvailableCouriersCardProps<C extends FulfillmentCourier = FulfillmentCourier> {
  /** List of couriers/rates available for this shipment. */
  couriers?: readonly C[] | C[];
  /** Alias for couriers */
  availableCouriers?: readonly C[] | C[];
  /** Controlled selection. Pass null to clear the selection. */
  selectedCourier?: C | null;
  /** Initial selected courier for uncontrolled usage. */
  defaultSelectedCourier?: C;
  /** Callback fired when a courier is selected. */
  onSelectCourier?: (courier: C) => void;
  /** Currency code used for rate formatting. Omit to show a plain localized number. */
  currency?: string;
  /** All visible and accessible copy in the courier selector. */
  labels?: Partial<AvailableCouriersCardLabels>;
  /** Form radio input name, e.g. "fulfillment-courier-0". Defaults to an auto-generated unique name. */
  name?: string;
  /** Optional direct heading override. Set to null or false to hide the heading. */
  title?: ReactNode;
  /** Optional shipment context shown beneath the heading. */
  subtitle?: ReactNode;
  /** Optional actions below the comparison, such as cancel and confirm. */
  footer?: ReactNode;
  /** Heading component level ("h4", "h5", etc.). Defaults to "h4". */
  titleComponent?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p";
  /** Whether to show the count badge next to the title. Defaults to true. */
  showCount?: boolean;
  /** Whether the selector is read-only / disabled. Defaults to false. */
  readOnly?: boolean;
  /** Renders only the current selection as a non-interactive carrier summary. */
  selectedOnly?: boolean;
  /** Accessible label override for the section. */
  ariaLabel?: string;
  /** Loading state while fetching rates. */
  loading?: boolean;
  /** Optional loading copy override. Defaults to labels.loadingMessage. */
  loadingMessage?: ReactNode;
  /** Error message if rates fetching failed. */
  error?: ReactNode;
  /** Optional empty state copy override. Defaults to labels.emptyMessage. */
  emptyMessage?: ReactNode;
  /** How many rates to show initially before the "Show all X services" toggle appears. Defaults to 3. Set to 0 or null to show all. */
  initialVisibleCount?: number;
  /** Whether to show the transit and estimated delivery date summary box when a courier is selected. Defaults to true. */
  showDeliveryEstimate?: boolean;
  /** Whether to show the expandable details & raw metadata accordion when a courier is selected. Defaults to true. */
  showMetadata?: boolean;
  /** Whether to automatically sort couriers by rate ascending. Defaults to true. */
  sortByRate?: boolean;
  /** Optional custom expected delivery label or override (e.g. "Nov 14, 2026"). */
  expectedDelivery?: string;
  /** Whether to wrap in an OpsCard surface with borders, padding, and subtle elevation. Defaults to false. */
  card?: boolean;
  /** Variant style: "embedded" (default) or "card" */
  variant?: "embedded" | "card";
  /** Optional extra CSS class */
  className?: string;
  /** Optional style */
  style?: React.CSSProperties;
  /** Test ID */
  dataTestId?: string;
  /** Standard OpsBaseComponentProps alias for dataTestId */
  testId?: string;
}

export interface AvailableCouriersCardLabels {
  title: string;
  sectionAriaLabel: string;
  couriersAvailableTemplate: string;
  savedRatesLegend: string;
  chooseCarrierLegend: string;
  courierOptionAriaTemplate: string;
  lowestPrice: string;
  showFewerServices: string;
  showAllServicesTemplate: string;
  loadingMessage: string;
  emptyMessage: string;
  transitEstimate: string;
  estimatedDelivery: string;
  notProvided: string;
  carrierEstimateTemplate: string;
  deliveryEstimateUnavailable: string;
  daySingularTemplate: string;
  dayPluralTemplate: string;
  dayRangeTemplate: string;
  detailsSummary: string;
  metadataTabsAriaLabel: string;
  overviewTab: string;
  rawMetadataTab: string;
  noMetadata: string;
  missingValue: string;
  booleanTrue: string;
  booleanFalse: string;
  rawMetadataJsonLabels?: Partial<TableAsJsonLabels>;
  metadata: {
    carrier: string;
    service: string;
    rate: string;
    providerRateId: string;
    transitEstimate: string;
    estimatedDelivery: string;
    chargeableWeight: string;
    weightUnit: string;
    serviceMode: string;
    surface: string;
    air: string;
    zone: string;
    rating: string;
    deliveryPerformance: string;
    pickupPerformance: string;
    tracking: string;
    proofOfDelivery: string;
  };
}

export const DEFAULT_AVAILABLE_COURIERS_CARD_LABELS: AvailableCouriersCardLabels = {
  title: "Available couriers",
  sectionAriaLabel: "Available shipping couriers",
  couriersAvailableTemplate: "{count} couriers available",
  savedRatesLegend: "Saved courier rates",
  chooseCarrierLegend: "Choose a shipping carrier",
  courierOptionAriaTemplate: "{carrier} {service}, {rate}, {transit}",
  lowestPrice: "Best rate",
  showFewerServices: "Show fewer services",
  showAllServicesTemplate: "Show all {count} services",
  loadingMessage: "Fetching live carrier rates…",
  emptyMessage: "No carrier rates available for this shipment.",
  transitEstimate: "Estimated transit",
  estimatedDelivery: "Estimated delivery",
  notProvided: "Not provided",
  carrierEstimateTemplate: "{carrier} estimate: {estimate}",
  deliveryEstimateUnavailable: "Estimate unavailable",
  daySingularTemplate: "{count} day",
  dayPluralTemplate: "{count} days",
  dayRangeTemplate: "{range} days",
  detailsSummary: "Service details & rate metadata",
  metadataTabsAriaLabel: "Courier metadata tabs",
  overviewTab: "Overview",
  rawMetadataTab: "Raw metadata",
  noMetadata: "No carrier metadata recorded.",
  missingValue: "—",
  booleanTrue: "Yes",
  booleanFalse: "No",
  metadata: {
    carrier: "Carrier",
    service: "Service",
    rate: "Rate",
    providerRateId: "Provider rate ID",
    transitEstimate: "Transit time",
    estimatedDelivery: "Est. delivery",
    chargeableWeight: "Chargeable weight",
    weightUnit: "kg",
    serviceMode: "Service mode",
    surface: "Surface",
    air: "Air",
    zone: "Zone",
    rating: "Carrier rating",
    deliveryPerformance: "Delivery score",
    pickupPerformance: "Pickup score",
    tracking: "Realtime tracking",
    proofOfDelivery: "Proof of delivery",
  },
};

export const money = (amount: number, currency?: string, locale?: string): string => {
  try {
    return currency
      ? new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 2 }).format(amount)
      : new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(amount);
  } catch {
    return amount.toFixed(2);
  }
};

export const dateLabel = (value?: string): string | undefined => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
};

export const transitLabel = (value: string | undefined, labels: AvailableCouriersCardLabels): string => {
  if (!value) return labels.deliveryEstimateUnavailable;
  const normalized = value.trim();
  if (/^\d+(?:\.\d+)?$/.test(normalized)) {
    return interpolateTemplate(Number(normalized) === 1 ? labels.daySingularTemplate : labels.dayPluralTemplate, { count: normalized });
  }
  const range = normalized.match(/^(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)$/);
  if (range) return interpolateTemplate(labels.dayRangeTemplate, { range: `${range[1]}–${range[2]}` });
  return normalized;
};

export const carrierInitials = (name: string): string => name
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map(part => part.charAt(0))
  .join("")
  .toUpperCase();

export const providerMetadata = (courier: FulfillmentCourier): unknown => ({
  ...courier,
  ...(courier.courierOption ?? {}),
});

export const metadataValue = (value: unknown, labels: AvailableCouriersCardLabels): string => {
  if (value === null || value === undefined || value === "") return labels.missingValue;
  if (typeof value === "boolean") return value ? labels.booleanTrue : labels.booleanFalse;
  return String(value);
};

type CourierMetadataField = readonly [label: string, value: unknown, icon: OpsIconValue];

function sameCourierService(first: FulfillmentCourier, second: FulfillmentCourier): boolean {
  if (first.courierCompanyId !== second.courierCompanyId) return false;
  if (first.providerRateId || second.providerRateId) return first.providerRateId === second.providerRateId;
  return first.courierName === second.courierName &&
    first.courierType === second.courierType &&
    first.rate === second.rate &&
    first.estimatedDeliveryDays === second.estimatedDeliveryDays;
}

export function AvailableCouriersCard<C extends FulfillmentCourier = FulfillmentCourier>({
  couriers,
  availableCouriers,
  selectedCourier,
  defaultSelectedCourier,
  onSelectCourier,
  currency,
  labels: suppliedLabels,
  name,
  title,
  subtitle,
  footer,
  titleComponent = "h4",
  showCount = true,
  readOnly = false,
  selectedOnly = false,
  loading = false,
  loadingMessage,
  error,
  emptyMessage,
  initialVisibleCount = 3,
  showDeliveryEstimate = true,
  showMetadata = true,
  sortByRate = true,
  expectedDelivery,
  card = false,
  variant = "embedded",
  className,
  style,
  dataTestId,
  testId,
  ariaLabel,
}: AvailableCouriersCardProps<C>): JSX.Element {
  const labels: AvailableCouriersCardLabels = {
    ...DEFAULT_AVAILABLE_COURIERS_CARD_LABELS,
    ...suppliedLabels,
    metadata: {
      ...DEFAULT_AVAILABLE_COURIERS_CARD_LABELS.metadata,
      ...suppliedLabels?.metadata,
    },
  };
  const resolvedTestId = testId ?? dataTestId ?? "available-couriers-card";
  const generatedId = useId();
  const radioGroupName = name || `available-couriers-${generatedId}`;
  const sectionTitle = title === undefined ? labels.title : title;
  const loadingCopy = loadingMessage ?? labels.loadingMessage;
  const emptyCopy = emptyMessage ?? labels.emptyMessage;

  const [internalSelected, setInternalSelected] = useState<C | undefined>(defaultSelectedCourier);
  const [showAllRates, setShowAllRates] = useState(false);
  const [metadataTab, setMetadataTab] = useState<"overview" | "raw">("overview");

  const currentSelected = selectedCourier !== undefined ? selectedCourier : internalSelected;

  const rawList = couriers ?? availableCouriers ?? [];
  const activeCouriers = useMemo(() => {
    const valid = [...rawList].filter(
      (c): c is C => c != null && Number.isFinite(c.rate) && c.rate >= 0,
    );
    if (!sortByRate) return valid;
    return valid.sort((a, b) => a.rate - b.rate);
  }, [rawList, sortByRate]);

  const lowestRate = useMemo(() => {
    return activeCouriers.length ? activeCouriers.reduce((min, courier) => Math.min(min, courier.rate), Infinity) : null;
  }, [activeCouriers]);

  const selectedReferenceIndex = currentSelected ? activeCouriers.indexOf(currentSelected) : -1;
  const selectedIndex = selectedReferenceIndex === -1 && currentSelected
    ? activeCouriers.findIndex(option => sameCourierService(option, currentSelected))
    : selectedReferenceIndex;

  const visibleCouriers = useMemo(() => {
    if (initialVisibleCount && initialVisibleCount > 0 && !showAllRates) {
      return activeCouriers.slice(0, initialVisibleCount);
    }
    return activeCouriers;
  }, [activeCouriers, initialVisibleCount, showAllRates]);

  const handleSelect = (courier: C) => {
    if (readOnly) return;
    if (selectedCourier === undefined) {
      setInternalSelected(courier);
    }
    onSelectCourier?.(courier);
  };

  const selectedExpectedDelivery = expectedDelivery || dateLabel(currentSelected?.edd);
  const selectedMetadata = currentSelected ? providerMetadata(currentSelected) : {};

  const metadataFields: CourierMetadataField[] = useMemo(() => {
    if (!currentSelected) return [];
    const fields: CourierMetadataField[] = [
      [labels.metadata.carrier, currentSelected.courierName, "shipping"],
      [labels.metadata.service, currentSelected.courierType, "metadata"],
      [labels.metadata.rate, money(currentSelected.rate, currency), "pricing"],
      [labels.metadata.providerRateId, currentSelected.providerRateId, "metadata"],
      [labels.metadata.transitEstimate, transitLabel(currentSelected.estimatedDeliveryDays, labels), "timeline"],
      [labels.metadata.estimatedDelivery, selectedExpectedDelivery, "availability"],
      [labels.metadata.chargeableWeight, currentSelected.chargeWeight == null ? undefined : `${currentSelected.chargeWeight} ${labels.metadata.weightUnit}`, "weight"],
      [labels.metadata.serviceMode, currentSelected.isSurface == null ? undefined : currentSelected.isSurface ? labels.metadata.surface : labels.metadata.air, "shipping"],
      [labels.metadata.zone, currentSelected.zone, "location"],
      [labels.metadata.rating, currentSelected.rating, "info"],
      [labels.metadata.deliveryPerformance, currentSelected.deliveryPerformance, "availability"],
      [labels.metadata.pickupPerformance, currentSelected.pickupPerformance, "warehouse"],
      [labels.metadata.tracking, currentSelected.realtimeTracking, "shipping"],
      [labels.metadata.proofOfDelivery, currentSelected.podAvailable, "warranty"],
    ];
    return fields.filter(([, val]) => val !== undefined && val !== "");
  }, [currentSelected, currency, labels, selectedExpectedDelivery]);

  const isCardSurface = card || variant === "card";
  const containerClasses = [
    "ops-shipment-rates",
    "ops-available-couriers-card",
    isCardSurface ? "ops-available-couriers-card--surface" : "",
    className || "",
  ].filter(Boolean).join(" ");

  return (
    <section
      className={containerClasses}
      style={style}
      aria-label={ariaLabel ?? labels.sectionAriaLabel}
      data-testid={resolvedTestId}
      data-test-id={resolvedTestId}
    >
      {sectionTitle != null && sectionTitle !== false && (
        <div className="ops-shipment-section-heading">
          <div>
            <OpsText kind="subtitle" component={titleComponent}>
              {sectionTitle}
            </OpsText>
            {subtitle && <div className="ops-available-couriers-card__subtitle">{subtitle}</div>}
          </div>
          {showCount && !selectedOnly && (
            <OpsText
              kind="inherit"
              component="span"
              className="ops-shipment-count"
              aria-label={interpolateTemplate(labels.couriersAvailableTemplate, { count: activeCouriers.length })}
            >
              {activeCouriers.length}
            </OpsText>
          )}
        </div>
      )}

      {error && (
        <OpsText kind="body" component="p" className="ops-shipment-card__error" role="alert">
          {error}
        </OpsText>
      )}

      {loading && (
        <div className="ops-custom-allocation__empty" role="status">
          {loadingCopy}
        </div>
      )}

      {!loading && !error && (selectedOnly ? !currentSelected : activeCouriers.length === 0) && (
        <div className="ops-custom-allocation__empty">
          {emptyCopy}
        </div>
      )}

      {!loading && !error && selectedOnly && currentSelected && (
        <div className="ops-shipment-rate-list">
          <div
            className="ops-shipment-rate is-selected ops-shipment-rate--readonly"
            aria-label={`${currentSelected.courierName} ${currentSelected.courierType}`}
            data-test-id={`${dataTestId ?? "available-couriers"}-selected`}
          >
            {currentSelected.providerImage ? (
              <img className="ops-shipment-carrier-logo" src={currentSelected.providerImage} alt="" loading="lazy" />
            ) : (
              <OpsText kind="inherit" component="span" className="ops-shipment-carrier-mark" aria-hidden="true">
                {carrierInitials(currentSelected.courierName)}
              </OpsText>
            )}
            <span className="ops-shipment-rate__main">
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{currentSelected.courierName}</OpsText>
              <OpsText kind="caption" component="small">
                {currentSelected.courierType}
                {currentSelected.estimatedDeliveryDays ? ` · ${transitLabel(currentSelected.estimatedDeliveryDays, labels)}` : ""}
              </OpsText>
            </span>
            <OpsText kind="inherit" component="span" className="ops-shipment-rate__price" sx={{ fontWeight: 700 }}>
              {money(currentSelected.rate, currency)}
            </OpsText>
          </div>
        </div>
      )}

      {!loading && !error && !selectedOnly && activeCouriers.length > 0 && (
        <fieldset className="ops-shipment-rate-list" disabled={readOnly}>
          <legend className="ops-shipment-visually-hidden">
            {readOnly ? labels.savedRatesLegend : labels.chooseCarrierLegend}
          </legend>

          {visibleCouriers.map((courier, courierIndex) => {
            const isSelected = selectedIndex === courierIndex;
            const isLowest = lowestRate !== null && courier.rate === lowestRate;

            return (
              <label
                key={`${courier.courierCompanyId}-${courier.providerRateId ?? courierIndex}`}
                className={`ops-shipment-rate${isSelected ? " is-selected" : ""}`}
              >
                <RadioInput
                  checked={isSelected}
                  disabled={readOnly}
                  onChange={() => handleSelect(courier)}
                  name={radioGroupName}
                  inputProps={{
                    "aria-label": interpolateTemplate(labels.courierOptionAriaTemplate, {
                      name: courier.courierName,
                      service: courier.courierType,
                      rate: money(courier.rate, currency),
                    }),
                  }}
                />
                {courier.providerImage ? (
                  <img
                    className="ops-shipment-carrier-logo"
                    src={courier.providerImage}
                    alt=""
                    loading="lazy"
                  />
                ) : (
                  <OpsText
                    kind="inherit"
                    component="span"
                    className="ops-shipment-carrier-mark"
                    aria-hidden="true"
                  >
                    {carrierInitials(courier.courierName)}
                  </OpsText>
                )}
                <span className="ops-shipment-rate__main">
                  <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
                    {courier.courierName}
                  </OpsText>
                  <OpsText kind="caption" component="small">
                    {courier.courierType}
                    {courier.estimatedDeliveryDays ? ` · ${transitLabel(courier.estimatedDeliveryDays, labels)}` : ""}
                  </OpsText>
                  {isLowest && <em>{labels.lowestPrice}</em>}
                </span>
                <OpsText kind="inherit" component="span" className="ops-shipment-rate__price" sx={{ fontWeight: 700 }}>
                  {money(courier.rate, currency)}
                </OpsText>
              </label>
            );
          })}

          {initialVisibleCount > 0 && activeCouriers.length > initialVisibleCount && (
            <PolyFormButton
              variant="ghost"
              size="small"
              className="ops-shipment-more-rates"
              aria-expanded={showAllRates}
              onClick={() => setShowAllRates(value => !value)}
            >
              {showAllRates ? labels.showFewerServices : interpolateTemplate(labels.showAllServicesTemplate, { count: activeCouriers.length })}
            </PolyFormButton>
          )}
        </fieldset>
      )}

      {currentSelected && showDeliveryEstimate && (
        <div className="ops-shipment-delivery-estimate">
          <div>
            <OpsText kind="inherit" component="span">{labels.transitEstimate}</OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
              {transitLabel(currentSelected.estimatedDeliveryDays, labels)}
            </OpsText>
          </div>
          <div>
            <OpsText kind="inherit" component="span">{labels.estimatedDelivery}</OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
              {selectedExpectedDelivery || labels.notProvided}
            </OpsText>
          </div>
          {currentSelected.etd && (
            <OpsText kind="body" component="p">
              {interpolateTemplate(labels.carrierEstimateTemplate, { estimate: currentSelected.etd })}
            </OpsText>
          )}
        </div>
      )}

      {currentSelected && showMetadata && (
        <details className="ops-shipment-metadata">
          <summary>
            {labels.detailsSummary}{" "}
            <svg className="ops-shipment-chevron" viewBox="0 0 20 20" aria-hidden="true">
              <path d="m5 7.5 5 5 5-5" />
            </svg>
          </summary>
          <div className="ops-shipment-metadata__content">
            <div className="ops-shipment-metadata__tabs" role="tablist" aria-label={labels.metadataTabsAriaLabel}>
              <PolyFormButton
                variant={metadataTab === "overview" ? "outlined" : "ghost"}
                size="small"
                role="tab"
                aria-selected={metadataTab === "overview"}
                onClick={() => setMetadataTab("overview")}
              >
                {labels.overviewTab}
              </PolyFormButton>
              <PolyFormButton
                variant={metadataTab === "raw" ? "outlined" : "ghost"}
                size="small"
                role="tab"
                aria-selected={metadataTab === "raw"}
                onClick={() => setMetadataTab("raw")}
              >
                {labels.rawMetadataTab}
              </PolyFormButton>
            </div>
            {metadataTab === "overview" ? (
              <div className="ops-shipment-metadata__list">
                {Array.from({ length: Math.ceil(metadataFields.length / 2) }, (_, rowIndex) => (
                  <div className="ops-shipment-metadata__row" key={metadataFields[rowIndex * 2]?.[0] ?? rowIndex}>
                    {metadataFields.slice(rowIndex * 2, rowIndex * 2 + 2).map(([label, value, icon]) => (
                      <dl className="ops-shipment-metadata__item" key={label}>
                        <OpsText kind="overline" component="dt">
                          <span className="ops-shipment-metadata__icon" aria-hidden="true">{resolveOpsIcon(icon)}</span>
                          {label}
                        </OpsText>
                        <OpsText kind="body" component="dd">{metadataValue(value, labels)}</OpsText>
                      </dl>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <TableAsJson
                data={selectedMetadata}
                title=""
                subtitle=""
                labels={labels.rawMetadataJsonLabels}
                card={false}
                showCopyButton
              />
            )}
          </div>
        </details>
      )}
      {footer && <footer className="ops-available-couriers-card__footer">{footer}</footer>}
    </section>
  );
}

export const AvailableCouriersList = AvailableCouriersCard;
export type AvailableCouriersListProps<C extends FulfillmentCourier = FulfillmentCourier> = AvailableCouriersCardProps<C>;
