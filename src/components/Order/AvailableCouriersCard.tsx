import { useId, useMemo, useState, type ReactNode } from "react";
import { OpsText } from "../Primitives/typography";
import { RadioInput, PolyFormButton } from "../Primitives";
import type { FulfillmentCourier } from "./FulfillmentTypes";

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
  /** Currency code or symbol, e.g. "USD". Defaults to "USD". */
  currency?: string;
  /** Form radio input name, e.g. "fulfillment-courier-0". Defaults to an auto-generated unique name. */
  name?: string;
  /** Section heading title. Defaults to "Available couriers". Set to null or false to hide. */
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
  /** Loading state while fetching rates. */
  loading?: boolean;
  /** Loading message. Defaults to "Fetching rates from carriers…". */
  loadingMessage?: ReactNode;
  /** Error message if rates fetching failed. */
  error?: ReactNode;
  /** Custom empty state message when no couriers are available. */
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
}

export const money = (amount: number, currency: string = "USD"): string => {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
};

export const dateLabel = (value?: string): string | undefined => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
};

export const transitLabel = (value?: string): string => {
  if (!value) return "Delivery estimate unavailable";
  const normalized = value.trim();
  if (/^\d+(?:\.\d+)?$/.test(normalized)) {
    return `${normalized} ${Number(normalized) === 1 ? "day" : "days"}`;
  }
  const range = normalized.match(/^(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)$/);
  if (range) return `${range[1]}–${range[2]} days`;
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

export const metadataValue = (value: unknown): string => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
};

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
  currency = "USD",
  name,
  title = "Available couriers",
  subtitle,
  footer,
  titleComponent = "h4",
  showCount = true,
  readOnly = false,
  loading = false,
  loadingMessage = "Fetching rates from carriers…",
  error,
  emptyMessage = "No courier options are available for this pickup location and destination.",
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
}: AvailableCouriersCardProps<C>): JSX.Element {
  const generatedId = useId();
  const radioGroupName = name || `available-couriers-${generatedId}`;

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

  const metadataFields: Array<[string, unknown]> = useMemo(() => {
    if (!currentSelected) return [];
    const fields: Array<[string, unknown]> = [
      ["Carrier", currentSelected.courierName],
      ["Service", currentSelected.courierType],
      ["Rate", money(currentSelected.rate, currency)],
      ["Provider rate ID", currentSelected.providerRateId],
      ["Transit estimate", transitLabel(currentSelected.estimatedDeliveryDays)],
      ["Estimated delivery", selectedExpectedDelivery],
      ["Chargeable weight", currentSelected.chargeWeight == null ? undefined : `${currentSelected.chargeWeight} kg`],
      ["Service mode", currentSelected.isSurface == null ? undefined : currentSelected.isSurface ? "Surface" : "Air"],
      ["Zone", currentSelected.zone],
      ["Rating", currentSelected.rating],
      ["Delivery performance", currentSelected.deliveryPerformance],
      ["Pickup performance", currentSelected.pickupPerformance],
      ["Tracking", currentSelected.realtimeTracking],
      ["Proof of delivery", currentSelected.podAvailable],
    ];
    return fields.filter(([, val]) => val !== undefined && val !== "");
  }, [currentSelected, currency, selectedExpectedDelivery]);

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
      aria-label="Available courier rates"
      data-test-id={dataTestId}
    >
      {title != null && title !== false && (
        <div className="ops-shipment-section-heading">
          <div>
            <OpsText kind="subtitle" component={titleComponent}>
              {title}
            </OpsText>
            {subtitle && <div className="ops-available-couriers-card__subtitle">{subtitle}</div>}
          </div>
          {showCount && (
            <OpsText
              kind="inherit"
              component="span"
              className="ops-shipment-count"
              aria-label={`${activeCouriers.length} couriers available`}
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
          {loadingMessage}
        </div>
      )}

      {!loading && !error && activeCouriers.length === 0 && (
        <div className="ops-custom-allocation__empty">
          {emptyMessage}
        </div>
      )}

      {!loading && !error && activeCouriers.length > 0 && (
        <fieldset className="ops-shipment-rate-list" disabled={readOnly}>
          <legend className="ops-shipment-visually-hidden">
            {readOnly ? "Saved courier rates" : "Choose a shipping carrier option"}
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
                    "aria-label": `${courier.courierName} ${courier.courierType}, ${money(courier.rate, currency)}`,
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
                    {courier.estimatedDeliveryDays ? ` · ${transitLabel(courier.estimatedDeliveryDays)}` : ""}
                  </OpsText>
                  {isLowest && <em>Lowest price</em>}
                </span>
                <OpsText kind="inherit" component="span" className="ops-shipment-rate__price">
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
              {showAllRates ? "Show fewer services" : `Show all ${activeCouriers.length} services`}
            </PolyFormButton>
          )}
        </fieldset>
      )}

      {currentSelected && showDeliveryEstimate && (
        <div className="ops-shipment-delivery-estimate">
          <div>
            <OpsText kind="inherit" component="span">Transit estimate</OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
              {transitLabel(currentSelected.estimatedDeliveryDays)}
            </OpsText>
          </div>
          <div>
            <OpsText kind="inherit" component="span">Estimated delivery</OpsText>
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
              {selectedExpectedDelivery || "Not provided"}
            </OpsText>
          </div>
          {currentSelected.etd && (
            <OpsText kind="body" component="p">
              Carrier estimate: {currentSelected.etd}
            </OpsText>
          )}
        </div>
      )}

      {currentSelected && showMetadata && (
        <details className="ops-shipment-metadata">
          <summary>
            Courier details &amp; full metadata{" "}
            <svg className="ops-shipment-chevron" viewBox="0 0 20 20" aria-hidden="true">
              <path d="m5 7.5 5 5 5-5" />
            </svg>
          </summary>
          <div className="ops-shipment-metadata__content">
            <div className="ops-shipment-metadata__tabs" role="tablist" aria-label="Courier details">
              <PolyFormButton
                variant={metadataTab === "overview" ? "outlined" : "ghost"}
                size="small"
                role="tab"
                aria-selected={metadataTab === "overview"}
                onClick={() => setMetadataTab("overview")}
              >
                Overview
              </PolyFormButton>
              <PolyFormButton
                variant={metadataTab === "raw" ? "outlined" : "ghost"}
                size="small"
                role="tab"
                aria-selected={metadataTab === "raw"}
                onClick={() => setMetadataTab("raw")}
              >
                Raw metadata
              </PolyFormButton>
            </div>
            {metadataTab === "overview" ? (
              <dl className="ops-shipment-metadata__list">
                {metadataFields.map(([label, value]) => (
                  <div key={label}>
                    <OpsText kind="overline" component="dt">{label}</OpsText>
                    <OpsText kind="body" component="dd">{metadataValue(value)}</OpsText>
                  </div>
                ))}
              </dl>
            ) : (
              <pre className="ops-shipment-metadata__raw">
                {JSON.stringify(selectedMetadata, null, 2) ?? "No provider metadata was returned."}
              </pre>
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
