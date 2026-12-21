import type { ReactNode } from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ScaleOutlinedIcon from "@mui/icons-material/ScaleOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import { GridChip, type GridChipTone } from "../Grid/GridChip";
import { LocationDetails, getLocationDetails, type LocationDetailsData } from "../FulfillmentCenters/LocationDetails";
import type { OpsBaseComponentProps } from "../../models";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import styles from "../../styles/orders.module.scss";

export interface ShipmentPackageSummaryData {
  quantityUsed?: number | string | null;
  totalUnits?: number | string | null;
  productDetails?: readonly { quantity?: number | string | null }[] | null;
  totalWeightKgs?: number | string | null;
  totalCost?: number | string | null;
}

export interface ShipmentDetailsAndDestinationsData {
  id?: string | number | null;
  shipmentId?: string | number | null;
  shipmentNumber?: string | number | null;
  status?: string | null;
  isReturn?: boolean | null;
  sourceType?: string | null;
  sourceNumber?: string | number | null;
  sourceId?: string | number | null;
  packagesUsed?: readonly ShipmentPackageSummaryData[] | null;
  totalPackages?: number | string | null;
  packageCount?: number | string | null;
  totalQuantity?: number | string | null;
  totalUnits?: number | string | null;
  totalWeightKgs?: number | string | null;
  weightKgs?: number | string | null;
  packagingCost?: number | string | null;
  shippingCost?: number | string | null;
  selectedCourierRate?: number | string | null;
  insuranceFee?: number | string | null;
  insuranceCost?: number | string | null;
  currency?: string | null;
  currencyCode?: string | null;
  insurancePurchased?: boolean | null;
  pickupLocation?: LocationDetailsData | Record<string, unknown> | null;
  deliveryAddress?: LocationDetailsData | Record<string, unknown> | null;
}

export interface ShipmentDetailsAndDestinationsLabels {
  shipmentNumberFallbackTemplate: string;
  statusFallback: string;
  returnBadge: string;
  orderTypeFallback: string;
  sourceNumberFallbackTemplate: string;
  pickupTitle: string;
  pickupContact: string;
  deliveryTitle: string;
  deliveryContact: string;
  returnTitle: string;
  returnContact: string;
  pickupAriaLabelTemplate: string;
  deliveryAriaLabelTemplate: string;
  returnAriaLabelTemplate: string;
  shipmentTotals: string;
  packages: string;
  units: string;
  totalWeight: string;
  shipmentCosts: string;
  packaging: string;
  shipping: string;
  insurance: string;
  insured: string;
  notInsured: string;
}

export interface ShipmentDetailsAndDestinationsIcons {
  shipment?: OpsIconValue;
  packages?: OpsIconValue;
  units?: OpsIconValue;
  weight?: OpsIconValue;
  packaging?: OpsIconValue;
  shipping?: OpsIconValue;
  insurance?: OpsIconValue;
}

export interface ShipmentDetailsAndDestinationsProps extends OpsBaseComponentProps {
  data: ShipmentDetailsAndDestinationsData;
  labels?: Partial<ShipmentDetailsAndDestinationsLabels>;
  icons?: Partial<ShipmentDetailsAndDestinationsIcons>;
  /** Renders the component inside a bordered white OpsCard surface. Defaults to true. */
  card?: boolean;
}

export const DEFAULT_SHIPMENT_DETAILS_AND_DESTINATIONS_LABELS: ShipmentDetailsAndDestinationsLabels = {
  shipmentNumberFallbackTemplate: "SHP-{shipmentId}",
  statusFallback: "Placed",
  returnBadge: "Return to FC",
  orderTypeFallback: "Order",
  sourceNumberFallbackTemplate: "#{sourceId}",
  pickupTitle: "Pickup location",
  pickupContact: "Pickup contact",
  deliveryTitle: "Delivery destination",
  deliveryContact: "Delivery contact",
  returnTitle: "Return destination",
  returnContact: "Return contact",
  pickupAriaLabelTemplate: "Pickup destination details for {name}",
  deliveryAriaLabelTemplate: "Delivery destination details for {name}",
  returnAriaLabelTemplate: "Return destination details for {name}",
  shipmentTotals: "Shipment totals",
  packages: "Packages",
  units: "Units",
  totalWeight: "Total weight",
  shipmentCosts: "Shipment costs",
  packaging: "Packaging",
  shipping: "Shipping",
  insurance: "Insurance",
  insured: "Insured",
  notInsured: "Not insured",
};

function recordOf(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function firstText(...values: unknown[]): string {
  const value = values.find((item) => (typeof item === "string" || typeof item === "number") && String(item).trim());
  return value == null ? "" : String(value).trim();
}

function amountOf(...values: unknown[]): number {
  for (const value of values) {
    if (value === null || value === undefined || value === "") continue;
    const amount = Number(value);
    if (Number.isFinite(amount)) return amount;
  }
  return 0;
}

function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

function toneForStatus(status: string): GridChipTone {
  const normalized = status.toLowerCase();
  if (/delivered|returned/.test(normalized)) return "success";
  if (/cancel|fail|void/.test(normalized)) return "error";
  if (/transit|return|awaiting|pickup/.test(normalized)) return "warning";
  return "neutral";
}

function shipmentLocationDetails(value: unknown, title: string, contactRole: string): LocationDetailsData {
  const source = recordOf(value) ?? {};
  const address = recordOf(source.address) ?? source;
  const contact = recordOf(source.contact)
    ?? recordOf(source.user)
    ?? recordOf(address.contact)
    ?? recordOf(address.user)
    ?? {};
  const contactName = [firstText(contact.firstName), firstText(contact.lastName)].filter(Boolean).join(" ");

  return getLocationDetails({
    ...source,
    locationName: firstText(source.locationName, source.addressNickName, source.nickname, source.name, title),
    address,
    contactName: firstText(source.contactName, contact.fullName, contact.name, contactName, address.nameOnAddress, address.recipientName),
    contactEmail: firstText(source.contactEmail, contact.email, address.emailOnAddress, address.email),
    contactPhone: source.contactPhone ?? contact.phone ?? address.phoneOnAddress ?? address.phone,
    contactAvatarUrl: firstText(source.contactAvatarUrl, contact.avatarUrl, address.avatarUrl),
    role: firstText(source.role, contact.role, contactRole),
    country: firstText(source.country, address.country),
    countryCode: firstText(source.countryCode, address.countryCode),
  });
}

function interpolate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

function icon(iconValue: OpsIconValue | undefined, fallback: ReactNode): ReactNode {
  return resolveOpsIcon(iconValue, fallback);
}

/** Combined shipment identity, pickup/delivery destinations, package totals, and cost summary. */
export function ShipmentDetailsAndDestinations({
  data,
  labels: labelsInput,
  icons,
  card = true,
  className,
  style,
  testId = "shipment-details-and-destinations",
}: ShipmentDetailsAndDestinationsProps): JSX.Element {
  const labels = { ...DEFAULT_SHIPMENT_DETAILS_AND_DESTINATIONS_LABELS, ...labelsInput };
  const packages: readonly ShipmentPackageSummaryData[] = data.packagesUsed ?? [];
  const packageCount = packages.length
    ? packages.reduce((total, item) => total + Math.max(0, amountOf(item.quantityUsed, 1)), 0)
    : Math.max(0, amountOf(data.totalPackages, data.packageCount));
  const packageUnits = packages.reduce((total, item) => {
    const detailUnits = (item.productDetails ?? []).reduce((count, detail) => count + amountOf(detail.quantity), 0);
    return total + amountOf(item.totalUnits, detailUnits);
  }, 0);
  const totalUnits = Math.max(0, amountOf(data.totalQuantity, data.totalUnits, packageUnits));
  const packageWeights = packages.reduce((total, item) => total + amountOf(item.totalWeightKgs), 0);
  const totalWeight = Math.max(0, packageWeights || amountOf(data.totalWeightKgs, data.weightKgs));
  const packageCost = packages.reduce((total, item) => total + amountOf(item.totalCost), 0);
  const packagingCost = Math.max(0, amountOf(data.packagingCost, packageCost));
  const shippingCost = Math.max(0, amountOf(data.shippingCost, data.selectedCourierRate));
  const insuranceCost = Math.max(0, amountOf(data.insuranceFee, data.insuranceCost));
  const totalShipmentCost = packagingCost + shippingCost + insuranceCost;
  const currency = firstText(data.currency, data.currencyCode) || "USD";
  const status = firstText(data.status, labels.statusFallback);
  const shipmentId = firstText(data.shipmentId, data.id);
  const shipmentNumber = firstText(
    data.shipmentNumber,
    interpolate(labels.shipmentNumberFallbackTemplate, { shipmentId }),
  );
  const sourceNumber = firstText(
    data.sourceNumber,
    data.sourceId == null ? "" : interpolate(labels.sourceNumberFallbackTemplate, { sourceId: String(data.sourceId) }),
  );
  const isReturn = Boolean(data.isReturn);
  const isInsured = Boolean(data.insurancePurchased) || insuranceCost > 0;
  const pickup = {
    ...shipmentLocationDetails(data.pickupLocation, labels.pickupTitle, labels.pickupContact),
    facilityType: "Pickup",
  };
  const delivery = {
    ...shipmentLocationDetails(
      data.deliveryAddress,
      isReturn ? labels.returnTitle : labels.deliveryTitle,
      isReturn ? labels.returnContact : labels.deliveryContact,
    ),
    facilityType: isReturn ? "Return" : "Delivery",
  };

  return (
    <div
      className={[styles.shipmentOverviewCell, className].filter(Boolean).join(" ")}
      style={
        card
          ? {
              padding: 20,
              border: "1px solid #dce9df",
              borderRadius: 14,
              background: "#fff",
              boxShadow: "0 1px 3px rgb(28 56 38 / 5%)",
              ...style,
            }
          : style
      }
      data-testid={testId}
    >
      <div className={styles.shipmentOverviewHeader}>
        <div className={styles.shipmentOverviewIdentity}>
          {icon(icons?.shipment, <LocalShippingOutlinedIcon aria-hidden="true" />)}
          <strong>{shipmentNumber}</strong>
          <GridChip label={status} tone={toneForStatus(status)} />
          {isReturn && <GridChip label={labels.returnBadge} tone="warning" />}
        </div>
        <div className={styles.shipmentOverviewOrder}>
          <span>{firstText(data.sourceType, labels.orderTypeFallback)}</span>
          <strong>{sourceNumber || "—"}</strong>
        </div>
      </div>

      <div className={styles.shipmentOverviewSummary}>
        <div className={styles.shipmentOverviewStats} aria-label={labels.shipmentTotals}>
          <div className={styles.shipmentOverviewStat}>
            {icon(icons?.packages, <Inventory2OutlinedIcon aria-hidden="true" />)}
            <span>{labels.packages}</span>
            <strong>{packageCount}</strong>
          </div>
          <div className={styles.shipmentOverviewStat}>
            {icons?.units != null ? icon(icons.units, <span aria-hidden="true">#</span>) : <span className={styles.shipmentOverviewStatIcon}>#</span>}
            <span>{labels.units}</span>
            <strong>{totalUnits}</strong>
          </div>
          <div className={styles.shipmentOverviewStat}>
            {icon(icons?.weight, <ScaleOutlinedIcon aria-hidden="true" />)}
            <span>{labels.totalWeight}</span>
            <strong>{totalWeight.toLocaleString("en-US", { maximumFractionDigits: 2 })} kg</strong>
          </div>
        </div>

        <section className={styles.shipmentCostSummary} aria-label={labels.shipmentCosts}>
          <div className={styles.shipmentCostSummaryHeading}>
            <span>{labels.shipmentCosts}</span>
            <strong>{formatMoney(totalShipmentCost, currency)}</strong>
          </div>
          <div className={styles.shipmentCostRow}>
            <span>{icon(icons?.packaging, <Inventory2OutlinedIcon aria-hidden="true" />)} {labels.packaging}</span>
            <strong>{formatMoney(packagingCost, currency)}</strong>
          </div>
          <div className={styles.shipmentCostRow}>
            <span>{icon(icons?.shipping, <LocalShippingOutlinedIcon aria-hidden="true" />)} {labels.shipping}</span>
            <strong>{formatMoney(shippingCost, currency)}</strong>
          </div>
          <div className={styles.shipmentCostRow}>
            <span>{icon(icons?.insurance, <SecurityOutlinedIcon aria-hidden="true" />)} {labels.insurance}</span>
            <strong>{formatMoney(insuranceCost, currency)}</strong>
          </div>
          <div className={styles.shipmentInsuranceStatus}>
            <GridChip label={isInsured ? labels.insured : labels.notInsured} tone={isInsured ? "success" : "neutral"} />
          </div>
        </section>
      </div>

      <div className={styles.shipmentsRouteCards}>
        <LocationDetails
          location={pickup}
          showCard
          showFacilityTag
          className={styles.shipmentPickupLocation}
          labels={{ rootAriaLabelTemplate: labels.pickupAriaLabelTemplate }}
          testId={`${testId}-pickup`}
        />
        <LocationDetails
          location={delivery}
          showCard
          showFacilityTag
          className={styles.shipmentDeliveryLocation}
          labels={{ rootAriaLabelTemplate: isReturn ? labels.returnAriaLabelTemplate : labels.deliveryAriaLabelTemplate }}
          testId={`${testId}-delivery`}
        />
      </div>
    </div>
  );
}

export default ShipmentDetailsAndDestinations;
