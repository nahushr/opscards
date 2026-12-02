import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import type { OpsBaseComponentProps } from "../../models";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { OpsText } from "../Primitives/typography";
import {
  DEFAULT_INVENTORY_LOCATION_CARD_LABELS,
  InventoryLocationCard,
  type InventoryLocationCardLabels,
} from "./InventoryLocationCard";
import { PickupLocationInventoryGrid } from "./PickupLocationInventoryGrid";
import type { InventoryLocationCardData } from "../../types";
import type { GridValidRowModel } from "@mui/x-data-grid";
import type { PickupLocationInventoryPackageGridOptions, PickupLocationInventoryProductGridOptions } from "./PickupLocationInventoryGrid";
import { DEFAULT_AUDIT_TRAIL_LABELS } from "../Tables/defaultGridLabels";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import styles from "../../styles/viewProductDetails.module.scss";

export interface ViewPickupLocationProduct {
  sku: string;
  title: string;
  brand?: string;
  category?: string;
  variant?: string;
  quantity: number;
  reorderPoint?: number;
  status?: string;
}

export interface ViewPickupLocationPackage {
  name: string;
  type: string;
  dimensions?: string;
  maxWeight?: number;
  capacity?: number;
  capacityUnit?: string;
  quantity: number;
  unitPrice?: number;
  currency?: string;
}

export interface ViewPickupLocationAddress {
  nickname?: string;
  addressNickName?: string;
  addressType?: string;
  isPrimary?: boolean;
  streetAddress?: string;
  street1?: string;
  streetAddress2?: string;
  street2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  countryCode?: string;
  nameOnAddress?: string;
  emailOnAddress?: string;
  phoneOnAddress?: string;
}

export interface ViewPickupLocationData {
  pickupLocationId?: number | string;
  locationName: string;
  status?: string;
  facilityType?: string;
  operatingCountries?: string[];
  country?: string;
  currency?: string;
  shipRocketPickupLocationId?: string;
  shippoAddressId?: string;
  address?: ViewPickupLocationAddress;
  addresses?: readonly ViewPickupLocationAddress[];
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string | number;
  /** Optional stock thresholds and operational metrics for the inventory summary card. */
  inventory?: Partial<InventoryLocationCardData>;
  notes?: string;
  products?: readonly ViewPickupLocationProduct[];
  packages?: readonly ViewPickupLocationPackage[];
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
}

export interface ViewPickupLocationLabels {
  title: string;
  subtitle?: string;
  addressTitle: string;
  addressSubtitle?: string;
  notesTitle: string;
  notesSubtitle?: string;
  productsTitle: string;
  productsSubtitle?: string;
  packagesTitle: string;
  packagesSubtitle?: string;
  audit: AuditTrailCardLabels;
  inventoryLocationCard: InventoryLocationCardLabels;
  locationName: string;
  facilityType: string;
  status: string;
  shipRocketId: string;
  shippoId: string;
  country: string;
  currency: string;
  empty: string;
}

export type ViewPickupLocationProductGridOptions = Omit<PickupLocationInventoryProductGridOptions, "rows"> & {
  /** Optional full ProductGrid rows; defaults to products mapped from the location data. */
  rows?: readonly GridValidRowModel[];
};

export type ViewPickupLocationPackageGridOptions = Omit<PickupLocationInventoryPackageGridOptions, "rows"> & {
  /** Optional full PackageGrid rows; defaults to packages mapped from the location data. */
  rows?: readonly GridValidRowModel[];
};

export interface ViewPickupLocationIcons {
  details?: OpsIconValue;
  address?: OpsIconValue;
  products?: OpsIconValue;
  packages?: OpsIconValue;
  notes?: OpsIconValue;
  audit?: OpsIconValue;
}

export const DEFAULT_VIEW_PICKUP_LOCATION_LABELS: ViewPickupLocationLabels = {
  title: "Fulfillment center details",
  subtitle: "Facility profile, carrier location identifiers, and operating status.",
  addressTitle: "Facility inventory & address",
  addressSubtitle: "Physical address, stock posture, and live logistics capacity.",
  notesTitle: "Operating notes",
  notesSubtitle: "Dispatch instructions, dock hours, and special handling notes.",
  productsTitle: "Products at this location",
  productsSubtitle: "Inventory allocations currently stocked at this facility.",
  packagesTitle: "Packages at this location",
  packagesSubtitle: "Cartons, mailers, and packaging inventory stocked on site.",
  audit: DEFAULT_AUDIT_TRAIL_LABELS,
  inventoryLocationCard: DEFAULT_INVENTORY_LOCATION_CARD_LABELS,
  locationName: "Location name",
  facilityType: "Facility type",
  status: "Status",
  shipRocketId: "Shiprocket pickup ID",
  shippoId: "Shippo address ID",
  country: "Country",
  currency: "Currency",
  empty: "—",
};

export interface ViewPickupLocationDetailsProps extends OpsBaseComponentProps {
  data: ViewPickupLocationData;
  labels?: Partial<ViewPickupLocationLabels>;
  icons?: ViewPickupLocationIcons;
  /** Shared ProductGrid labels, columns, and cell options. Row selectors and Views are disabled in this view. */
  productGrid?: ViewPickupLocationProductGridOptions;
  /** Shared PackageGrid labels, columns, and cell options. Row selectors and Views are disabled in this view. */
  packageGrid?: ViewPickupLocationPackageGridOptions;
}

/**
 * Enterprise read-only Fulfillment Center / Pickup Location view matching
 * SimpliShelf-Admin standards with master cards for location specifications,
 * horizontal inventory summary, products and packages at this location, operating notes, and audit history.
 */
export function ViewPickupLocationDetails({
  data,
  labels: suppliedLabels,
  icons,
  productGrid,
  packageGrid,
  className,
  style,
  testId = "view-pickup-location-details",
}: Readonly<ViewPickupLocationDetailsProps>): JSX.Element {
  const labels: ViewPickupLocationLabels = {
    ...DEFAULT_VIEW_PICKUP_LOCATION_LABELS,
    ...suppliedLabels,
    audit: { ...DEFAULT_VIEW_PICKUP_LOCATION_LABELS.audit, ...suppliedLabels?.audit },
    inventoryLocationCard: {
      ...DEFAULT_VIEW_PICKUP_LOCATION_LABELS.inventoryLocationCard,
      ...suppliedLabels?.inventoryLocationCard,
    },
  };
  const format = (value: unknown): string =>
    value == null || value === "" ? labels.empty : String(value);

  const fields = (values: readonly [string, unknown][]) => (
    <dl className={styles.fields}>
      {values.map(([label, value], index) => (
        <div className={styles.field} key={`${label}-${index}`}>
          <dt>{label}</dt>
          <dd>{format(value)}</dd>
        </div>
      ))}
    </dl>
  );

  const address = data.address ?? data.addresses?.[0];
  const street1 = address?.streetAddress ?? address?.street1;
  const street2 = address?.streetAddress2 ?? address?.street2;
  const locality = [address?.city, address?.state, address?.postalCode].filter(Boolean).join(", ");
  const country = data.country ?? address?.country ?? "United States";
  const inventoryContactPhone = data.inventory?.contactPhone ?? data.contactPhone ?? address?.phoneOnAddress;
  const locationInventory = {
    ...data.inventory,
    id: String(data.pickupLocationId ?? data.locationName),
    name: data.locationName,
    code: data.pickupLocationId == null ? undefined : String(data.pickupLocationId),
    address: [street1, street2].filter(Boolean).join(", "),
    city: locality,
    country,
    onHand: data.inventory?.onHand ?? (data.products ?? []).reduce((total, product) => total + product.quantity, 0),
    packageOnHand: data.inventory?.packageOnHand ?? (data.packages ?? []).reduce((total, pkg) => total + pkg.quantity, 0),
    uniqueProductsCount: data.inventory?.uniqueProductsCount ?? data.products?.length ?? 0,
    uniquePackagesCount: data.inventory?.uniquePackagesCount ?? data.packages?.length ?? 0,
    currency: data.inventory?.currency ?? data.currency,
    contactName: data.inventory?.contactName ?? data.contactName ?? address?.nameOnAddress,
    contactEmail: data.inventory?.contactEmail ?? data.contactEmail ?? address?.emailOnAddress,
    contactPhone: inventoryContactPhone == null ? undefined : String(inventoryContactPhone),
  };
  const productRows = productGrid?.rows ?? (data.products ?? []).map((product, index) => ({
    ...product,
    id: `${data.pickupLocationId ?? data.locationName}-product-${product.sku || index}`,
  }));
  const packageRows = packageGrid?.rows ?? (data.packages ?? []).map((pkg, index) => {
    const dimensions = (pkg.dimensions ?? "").match(/[\d.]+/g)?.map(Number) ?? [];
    return {
      id: `${data.pickupLocationId ?? data.locationName}-package-${index}`,
      packageName: pkg.name,
      packageType: pkg.type,
      length: dimensions[0],
      breadth: dimensions[1],
      height: dimensions[2],
      maxWeight: pkg.maxWeight,
      pricePerUnit: pkg.unitPrice,
      currency: pkg.currency,
      capacity: pkg.capacity,
      capacityUnit: pkg.capacityUnit,
      pickupLocations: [{
        id: `${data.pickupLocationId ?? data.locationName}-package-location-${index}`,
        name: data.locationName,
        packageQuantity: pkg.quantity,
      }],
    };
  });

  return (
    <div
      className={`${styles.root} ${className ?? ""}`.trim()}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      {/* Master Card 1: Location Details */}
      <section className={styles.card} data-testid={`${testId}-details-card`} data-test-id={`${testId}-details-card`}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            {resolveOpsIcon(icons?.details, <WarehouseOutlinedIcon />)} {labels.title}
          </OpsText>
          {labels.subtitle && (
            <OpsText kind="secondary" component="p">
              {labels.subtitle}
            </OpsText>
          )}
        </header>

        {fields([
          [labels.locationName, data.locationName],
          [labels.facilityType, data.facilityType ?? "Distribution Center"],
          [labels.status, data.status ?? "Open"],
          [labels.shipRocketId, data.shipRocketPickupLocationId],
          [labels.shippoId, data.shippoAddressId],
          [labels.country, country],
          [labels.currency, data.currency ?? "USD"],
        ])}
      </section>

      {/* Master Card 2: Inventory location summary */}
      <section className={styles.card} data-testid={`${testId}-inventory-card`} data-test-id={`${testId}-inventory-card`}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            {resolveOpsIcon(icons?.address, <WarehouseOutlinedIcon />)} {labels.addressTitle}
          </OpsText>
          {labels.addressSubtitle && (
            <OpsText kind="secondary" component="p">
              {labels.addressSubtitle}
            </OpsText>
          )}
        </header>

        <InventoryLocationCard
          data={locationInventory}
          labels={labels.inventoryLocationCard}
          layout="horizontal"
          testId={`${testId}-inventory`}
        />
      </section>

      {/* Master Card 3: Products at this location */}
      {productRows.length > 0 && (
        <section className={`${styles.card} ${styles.gridCard}`} data-testid={`${testId}-products-card`} data-test-id={`${testId}-products-card`}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.products, <ShoppingCartOutlinedIcon />)} {labels.productsTitle}
            </OpsText>
            {labels.productsSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.productsSubtitle}
              </OpsText>
            )}
          </header>

          <PickupLocationInventoryGrid
            variant="products"
            rows={productRows}
            options={productGrid}
            toolbarTopPadding={16}
            testId={`${testId}-products-grid`}
          />
        </section>
      )}

      {/* Master Card 4: Packages at this location */}
      {packageRows.length > 0 && (
        <section className={`${styles.card} ${styles.gridCard}`} data-testid={`${testId}-packages-card`} data-test-id={`${testId}-packages-card`}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.packages, <AllInboxOutlinedIcon />)} {labels.packagesTitle}
            </OpsText>
            {labels.packagesSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.packagesSubtitle}
              </OpsText>
            )}
          </header>

          <PickupLocationInventoryGrid
            variant="packages"
            rows={packageRows}
            options={packageGrid}
            toolbarTopPadding={16}
            testId={`${testId}-packages-grid`}
          />
        </section>
      )}

      {/* Master Card 5: Notes & Operating Instructions */}
      <section className={styles.card} data-testid={`${testId}-notes-card`} data-test-id={`${testId}-notes-card`}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            {resolveOpsIcon(icons?.notes, <NotesOutlinedIcon />)} {labels.notesTitle}
          </OpsText>
          {labels.notesSubtitle && (
            <OpsText kind="secondary" component="p">
              {labels.notesSubtitle}
            </OpsText>
          )}
        </header>
        <p className={styles.notes}>{format(data.notes)}</p>
      </section>

      {/* Master Card 6: Audit Trail */}
      <AuditTrailCard
        createdBy={data.createdBy}
        createdAt={data.createdAt}
        modifiedBy={data.modifiedBy}
        modifiedAt={data.modifiedAt}
        labels={labels.audit}
        icon={resolveOpsIcon(icons?.audit)}
        testId={`${testId}-audit`}
      />
    </div>
  );
}

export const ViewPickupLocation = ViewPickupLocationDetails;
export default ViewPickupLocationDetails;
