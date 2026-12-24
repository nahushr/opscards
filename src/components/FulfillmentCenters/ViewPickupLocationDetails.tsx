import { useMemo, type ReactNode } from "react";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import type { OpsViewFieldsProps } from "../../models";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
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
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import { GridLocationStockCell } from "../Grid/GridLocationStockCell";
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
  lastRestockDate?: string;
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
  lastRestockDate?: string;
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
  /** Stable location identifier used to scope product and package inventory requests. */
  pickupLocationId: number | string;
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
  locationName?: OpsIconValue;
  facilityType?: OpsIconValue;
  status?: OpsIconValue;
  shipRocketId?: OpsIconValue;
  shippoId?: OpsIconValue;
  country?: OpsIconValue;
  currency?: OpsIconValue;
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

export interface ViewPickupLocationDetailsProps extends OpsViewFieldsProps {
  data: ViewPickupLocationData;
  labels?: Partial<ViewPickupLocationLabels>;
  icons?: ViewPickupLocationIcons;
  /** Shared ProductGrid labels, columns, and cell options. Row selectors and Views are disabled in this view. */
  productGrid?: ViewPickupLocationProductGridOptions;
  /** Shared PackageGrid labels, columns, and cell options. Row selectors and Views are disabled in this view. */
  packageGrid?: ViewPickupLocationPackageGridOptions;
  /** Optional Purchase Orders grid rendered inside the Orders, Purchase Orders & Shipments master card above Notes. */
  purchaseOrdersContent?: ReactNode;
  /** Optional Orders grid rendered inside the Orders, Purchase Orders & Shipments master card above Notes. */
  ordersContent?: ReactNode;
  /** Optional Shipments grid rendered inside the Orders, Purchase Orders & Shipments master card above Notes. */
  shipmentsContent?: ReactNode;
  ordersAndPurchaseOrdersTitle?: string;
  ordersAndPurchaseOrdersSubtitle?: string;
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
  purchaseOrdersContent,
  ordersContent,
  shipmentsContent,
  ordersAndPurchaseOrdersTitle = "Orders, Purchase Orders & Shipments",
  ordersAndPurchaseOrdersSubtitle = "Orders, purchase orders, and outbound or return shipments routed through this fulfillment center.",
  detailFields,
  className,
  style,
  testId = "view-pickup-location-details",
  disabledBgCard = false,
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

  const fields = (values: readonly [string, string, unknown][]) => (
    <dl className={styles.fields}>
      {values.map(([key, label, value], index) => (
        <div
          className={styles.field}
          key={`${key}-${index}`}
          data-testid={`${testId}-field-${key}`}
          data-test-id={`${testId}-field-${key}`}
        >
          <dt
            data-testid={`${testId}-field-${key}-label`}
            data-test-id={`${testId}-field-${key}-label`}
          >
            <span className={styles.fieldLabel}>
              {resolveOpsIcon(icons?.[key as keyof ViewPickupLocationIcons]) != null && (
                <span className={styles.fieldLabelIcon} aria-hidden="true">
                  {resolveOpsIcon(icons?.[key as keyof ViewPickupLocationIcons])}
                </span>
              )}
              <span>{label}</span>
            </span>
          </dt>
          <dd
            data-testid={`${testId}-field-${key}-value`}
            data-test-id={`${testId}-field-${key}-value`}
          >
            {format(value)}
          </dd>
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
  const productRows = useMemo(
    () =>
      (productGrid?.rows ?? (data.products ?? []).map((product, index) => ({
        ...product,
        id: `${data.pickupLocationId ?? data.locationName}-product-${product.sku || index}`,
        stockQuantity: product.quantity,
        lastRestockDate: product.lastRestockDate ?? data.inventory?.restockDate,
      }))).map((row, index) => {
        const firstVariant = Array.isArray((row as Record<string, any>).variants) ? (row as Record<string, any>).variants[0] : undefined;
        return {
          ...row,
          stockQuantity: (row as Record<string, any>).stockQuantity ?? (row as Record<string, any>).quantity ?? firstVariant?.availableQuantity ?? (data.products?.[index]?.quantity ?? 0),
          lastRestockDate: (row as Record<string, any>).lastRestockDate ?? data.inventory?.restockDate,
        };
      }),
    [productGrid?.rows, data.products, data.pickupLocationId, data.locationName, data.inventory?.restockDate],
  );
  const packageRows = useMemo(
    () =>
      (packageGrid?.rows ?? (data.packages ?? []).map((pkg, index) => {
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
          stockQuantity: pkg.quantity,
          lastRestockDate: pkg.lastRestockDate ?? data.inventory?.packageRestockDate,
          pickupLocations: [{
            id: `${data.pickupLocationId ?? data.locationName}-package-location-${index}`,
            name: data.locationName,
            packageQuantity: pkg.quantity,
          }],
        };
      })).map((row, index) => {
        const rawLocations = (row as Record<string, any>).pickupLocations as Array<{ pickupLocationId?: number | string; id?: number | string; packageQuantity?: number }> | undefined;
        const matchedLoc = Array.isArray(rawLocations)
          ? rawLocations.find((loc) => String(loc.pickupLocationId ?? loc.id) === String(data.pickupLocationId)) ?? rawLocations[0]
          : undefined;
        return {
          ...row,
          stockQuantity: (row as Record<string, any>).stockQuantity ?? (row as Record<string, any>).quantity ?? matchedLoc?.packageQuantity ?? (data.packages?.[index]?.quantity ?? 0),
          lastRestockDate: (row as Record<string, any>).lastRestockDate ?? data.inventory?.packageRestockDate,
        };
      }),
    [packageGrid?.rows, data.packages, data.pickupLocationId, data.locationName, data.inventory?.packageRestockDate],
  );

  const stockColumn = useMemo<GridColDef>(
    () => ({
      field: "locationStock",
      headerName: "Stock & last restocked",
      width: 240,
      sortable: false,
      filterable: false,
      renderCell: ({ row }) => (
        <GridLocationStockCell
          quantity={(row as Record<string, any>).stockQuantity}
          lastRestockDate={(row as Record<string, any>).lastRestockDate}
          testId={`${testId}-stock-cell-${String(row.id ?? "row")}`}
        />
      ),
    }),
    [testId],
  );

  const resolvedProductGridOptions = useMemo(
    () => ({
      ...productGrid,
      additionalColumns: [...(productGrid?.additionalColumns ?? []), stockColumn],
    }),
    [productGrid, stockColumn],
  );

  const resolvedPackageGridOptions = useMemo(
    () => ({
      ...packageGrid,
      additionalColumns: [...(packageGrid?.additionalColumns ?? []), stockColumn],
    }),
    [packageGrid, stockColumn],
  );
  const hasInventoryFetcher = (options: PickupLocationInventoryProductGridOptions | PickupLocationInventoryPackageGridOptions | undefined): boolean =>
    Boolean(options?.fetchData ?? options?.endpoints?.fetchData ?? options?.dataSource?.fetchData ?? options?.dataSource?.endpoints?.fetchData);

  return (
    <div
      className={`${styles.root} ${disabledBgCard ? styles.rootDisabledBgCard : ""} ${className ?? ""}`.trim()}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />
      {/* Master Card 1: Location Details */}
      <section className={styles.card} data-testid={`${testId}-details-card`} data-test-id={`${testId}-details-card`}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3" data-testid={`${testId}-details-title`} data-test-id={`${testId}-details-title`}>
            {resolveOpsIcon(icons?.details, <WarehouseOutlinedIcon />)} {labels.title}
          </OpsText>
          {labels.subtitle && (
            <OpsText kind="secondary" component="p" data-testid={`${testId}-details-subtitle`} data-test-id={`${testId}-details-subtitle`}>
              {labels.subtitle}
            </OpsText>
          )}
        </header>

        {fields([
          ["locationName", labels.locationName, data.locationName],
          ["facilityType", labels.facilityType, data.facilityType],
          ["status", labels.status, data.status],
          ["shipRocketId", labels.shipRocketId, data.shipRocketPickupLocationId],
          ["shippoId", labels.shippoId, data.shippoAddressId],
          ["country", labels.country, country],
          ["currency", labels.currency, data.currency],
        ])}
      </section>

      {/* Master Card 2: Inventory location summary */}
      <section className={styles.card} data-testid={`${testId}-inventory-card`} data-test-id={`${testId}-inventory-card`}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3" data-testid={`${testId}-inventory-title`} data-test-id={`${testId}-inventory-title`}>
            {resolveOpsIcon(icons?.address, <WarehouseOutlinedIcon />)} {labels.addressTitle}
          </OpsText>
          {labels.addressSubtitle && (
            <OpsText kind="secondary" component="p" data-testid={`${testId}-inventory-subtitle`} data-test-id={`${testId}-inventory-subtitle`}>
              {labels.addressSubtitle}
            </OpsText>
          )}
        </header>

        <InventoryLocationCard
          data={locationInventory}
          labels={labels.inventoryLocationCard}
          layout="horizontal"
          testId={`${testId}-inventory`}
          disabledBgCard
        />
      </section>

      {/* Master Card 3: Products at this location */}
      {(productRows.length > 0 || hasInventoryFetcher(productGrid)) && (
        <section className={`${styles.card} ${styles.gridCard}`} data-testid={`${testId}-products-card`} data-test-id={`${testId}-products-card`}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3" data-testid={`${testId}-products-title`} data-test-id={`${testId}-products-title`}>
              {resolveOpsIcon(icons?.products, <ShoppingCartOutlinedIcon />)} {labels.productsTitle}
            </OpsText>
            {labels.productsSubtitle && (
              <OpsText kind="secondary" component="p" data-testid={`${testId}-products-subtitle`} data-test-id={`${testId}-products-subtitle`}>
                {labels.productsSubtitle}
              </OpsText>
            )}
          </header>

          <PickupLocationInventoryGrid
            variant="products"
            pickupLocationId={data.pickupLocationId}
            rows={productRows}
            options={resolvedProductGridOptions}
            toolbarTopPadding={16}
            testId={`${testId}-products-grid`}
          />
        </section>
      )}

      {/* Master Card 4: Packages at this location */}
      {(packageRows.length > 0 || hasInventoryFetcher(packageGrid)) && (
        <section className={`${styles.card} ${styles.gridCard}`} data-testid={`${testId}-packages-card`} data-test-id={`${testId}-packages-card`}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3" data-testid={`${testId}-packages-title`} data-test-id={`${testId}-packages-title`}>
              {resolveOpsIcon(icons?.packages, <AllInboxOutlinedIcon />)} {labels.packagesTitle}
            </OpsText>
            {labels.packagesSubtitle && (
              <OpsText kind="secondary" component="p" data-testid={`${testId}-packages-subtitle`} data-test-id={`${testId}-packages-subtitle`}>
                {labels.packagesSubtitle}
              </OpsText>
            )}
          </header>

          <PickupLocationInventoryGrid
            variant="packages"
            pickupLocationId={data.pickupLocationId}
            rows={packageRows}
            options={resolvedPackageGridOptions}
            toolbarTopPadding={16}
            testId={`${testId}-packages-grid`}
          />
        </section>
      )}

      {(purchaseOrdersContent || ordersContent || shipmentsContent) && (
        <section
          className={styles.card}
          data-testid={`${testId}-orders-po-shipments`}
          data-test-id={`${testId}-orders-po-shipments`}
        >
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              <ReceiptLongOutlinedIcon /> {ordersAndPurchaseOrdersTitle}
            </OpsText>
            {ordersAndPurchaseOrdersSubtitle && (
              <OpsText kind="secondary" component="p">
                {ordersAndPurchaseOrdersSubtitle}
              </OpsText>
            )}
          </header>
          <div style={{ display: "grid", gap: 24, width: "100%", minWidth: 0 }}>
            {purchaseOrdersContent && (
              <section style={{ display: "grid", gap: 12, width: "100%", minWidth: 0 }}>
                <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}>
                  <LocalShippingOutlinedIcon aria-hidden="true" />
                  <span>Purchase Orders</span>
                </OpsText>
                <div style={{ width: "100%", minWidth: 0 }}>{purchaseOrdersContent}</div>
              </section>
            )}
            {ordersContent && (
              <section
                style={{
                  display: "grid",
                  gap: 12,
                  width: "100%",
                  minWidth: 0,
                  ...(purchaseOrdersContent ? { borderTop: "1px solid #e5ece9", paddingTop: 22 } : {}),
                }}
              >
                <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}>
                  <ShoppingBagOutlinedIcon aria-hidden="true" />
                  <span>Orders</span>
                </OpsText>
                <div style={{ width: "100%", minWidth: 0 }}>{ordersContent}</div>
              </section>
            )}
            {shipmentsContent && (
              <section
                style={{
                  display: "grid",
                  gap: 12,
                  width: "100%",
                  minWidth: 0,
                  ...(purchaseOrdersContent || ordersContent ? { borderTop: "1px solid #e5ece9", paddingTop: 22 } : {}),
                }}
              >
                <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}>
                  <LocalShippingOutlinedIcon aria-hidden="true" />
                  <span>Shipments (Outbound &amp; Returns)</span>
                </OpsText>
                <div style={{ width: "100%", minWidth: 0 }}>{shipmentsContent}</div>
              </section>
            )}
          </div>
        </section>
      )}

      {/* Master Card 5: Notes & Operating Instructions */}
      <section className={styles.card} data-testid={`${testId}-notes-card`} data-test-id={`${testId}-notes-card`}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3" data-testid={`${testId}-notes-title`} data-test-id={`${testId}-notes-title`}>
            {resolveOpsIcon(icons?.notes, <NotesOutlinedIcon />)} {labels.notesTitle}
          </OpsText>
          {labels.notesSubtitle && (
            <OpsText kind="secondary" component="p" data-testid={`${testId}-notes-subtitle`} data-test-id={`${testId}-notes-subtitle`}>
              {labels.notesSubtitle}
            </OpsText>
          )}
        </header>
        <div className={styles.notesCard} data-testid={`${testId}-notes-field`} data-test-id={`${testId}-notes-field`}>
          <p className={styles.notes} data-testid={`${testId}-notes-value`} data-test-id={`${testId}-notes-value`}>{format(data.notes)}</p>
        </div>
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
