import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PhotoLibraryOutlinedIcon from "@mui/icons-material/PhotoLibraryOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import type { ReactNode } from "react";
import type { OpsAuditMetadata, OpsViewFieldsProps } from "../../models";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import { GridChip } from "../Grid/GridChip";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import { OpsText } from "../Primitives/typography";
import { ProductDetailsPhotoGallery } from "../Products/ProductDetailsPhotoGallery";
import { ProductStockLocationList, type ProductStockLocation, type ProductStockLocationListLabels } from "../FulfillmentCenters/ProductStockLocationList";
import type { PickupLocationInventoryDialogOptions } from "../FulfillmentCenters/PickupLocationInventoryGrid";
import type { ProductGalleryImageSource, ProductImageGalleryLabels } from "../Products/ProductImageGallery";
import {
  DEFAULT_AUDIT_TRAIL_LABELS,
  DEFAULT_IMAGE_GALLERY_LABELS,
  DEFAULT_PRODUCT_STOCK_LOCATION_LABELS,
} from "../Tables/defaultGridLabels";
import styles from "../../styles/viewProductDetails.module.scss";

export interface ViewPackageDetailsData extends OpsAuditMetadata {
  name: string;
  type: string;
  length?: number;
  breadth?: number;
  height?: number;
  maxWeight?: number;
  capacity?: number;
  packingWeightLimit?: number;
  currency?: string;
  pricePerUnit?: number;
  notes?: string;
  images?: ProductGalleryImageSource;
  locations?: readonly ProductStockLocation[];
}

export interface ViewPackageDetailsLabels {
  title: string;
  description?: string;
  packageSubtitle?: string;
  notesTitle: string;
  notesSubtitle?: string;
  audit: AuditTrailCardLabels;
  images: string;
  imagesSubtitle?: string;
  locations: string;
  locationsSubtitle?: string;
  name: string;
  type: string;
  length: string;
  breadth: string;
  height: string;
  maxWeight: string;
  capacity: string;
  packingWeightLimit: string;
  currency: string;
  pricePerUnit: string;
  empty: string;
}

export const DEFAULT_VIEW_PACKAGE_DETAILS_LABELS: ViewPackageDetailsLabels = {
  title: "Package specifications",
  packageSubtitle: "Dimensions, capacity, weight limits, and unit pricing",
  notesTitle: "Package notes",
  notesSubtitle: "Handling instructions and warehouse guidance",
  audit: DEFAULT_AUDIT_TRAIL_LABELS,
  images: "Package photos",
  imagesSubtitle: "Visual inspection and container photography",
  locations: "Inventory by location",
  locationsSubtitle: "Stock distribution across pickup and fulfillment centers",
  name: "Package name",
  type: "Package type",
  length: "Length",
  breadth: "Breadth",
  height: "Height",
  maxWeight: "Max weight",
  capacity: "Capacity",
  packingWeightLimit: "Packing weight limit",
  currency: "Currency",
  pricePerUnit: "Price per unit",
  empty: "—",
};

export interface ViewPackageDetailsIcons {
  details?: OpsIconValue;
  name?: OpsIconValue;
  type?: OpsIconValue;
  length?: OpsIconValue;
  breadth?: OpsIconValue;
  height?: OpsIconValue;
  maxWeight?: OpsIconValue;
  capacity?: OpsIconValue;
  packingWeightLimit?: OpsIconValue;
  currency?: OpsIconValue;
  pricePerUnit?: OpsIconValue;
  images?: OpsIconValue;
  locations?: OpsIconValue;
  notes?: OpsIconValue;
  audit?: OpsIconValue;
}

export interface ViewPackageDetailsProps extends OpsViewFieldsProps {
  data: ViewPackageDetailsData;
  labels?: ViewPackageDetailsLabels;
  icons?: ViewPackageDetailsIcons;
  imageGalleryLabels?: ProductImageGalleryLabels;
  locationLabels?: ProductStockLocationListLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  /** Optional Purchase Orders grid rendered inside the Orders & Purchase Orders master card above Notes. */
  purchaseOrdersContent?: ReactNode;
  /** Optional Orders grid rendered inside the Orders & Purchase Orders master card above Notes. */
  ordersContent?: ReactNode;
  ordersAndPurchaseOrdersTitle?: string;
  ordersAndPurchaseOrdersSubtitle?: string;
}

/** Read-only package specifications, images, and inventory by location arranged in master cards. */
export function ViewPackageDetails({
  data,
  labels = DEFAULT_VIEW_PACKAGE_DETAILS_LABELS,
  icons,
  detailFields,
  imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
  locationLabels = DEFAULT_PRODUCT_STOCK_LOCATION_LABELS,
  inventoryDialog,
  purchaseOrdersContent,
  ordersContent,
  ordersAndPurchaseOrdersTitle = "Orders & Purchase Orders",
  ordersAndPurchaseOrdersSubtitle = "Orders and purchase orders packed using this package.",
  className,
  style,
  testId = "view-package-details",
  disabledBgCard = false,
}: Readonly<ViewPackageDetailsProps>): JSX.Element {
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
              {resolveOpsIcon(icons?.[key as keyof ViewPackageDetailsIcons]) != null && (
                <span className={styles.fieldLabelIcon} aria-hidden="true">{resolveOpsIcon(icons?.[key as keyof ViewPackageDetailsIcons])}</span>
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

  const subtitle =
    labels.packageSubtitle ??
    (labels.description &&
    labels.description.toLowerCase().trim() !== "package specifications and inventory"
      ? labels.description
      : undefined);

  return (
    <div
      className={`${styles.root} ${disabledBgCard ? styles.rootDisabledBgCard : ""} ${className ?? ""}`.trim()}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-test-id={testId}
      data-testid={testId}
    >
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />
      {/* Master Card 1: Package Specifications */}
      <section className={styles.card} data-testid={`${testId}-details`} data-test-id={`${testId}-details`}>
        <header className={styles.header}>
          <OpsText
            kind="heading"
            component="h3"
            data-testid={`${testId}-details-title`}
            data-test-id={`${testId}-details-title`}
          >
            {resolveOpsIcon(icons?.details, <Inventory2OutlinedIcon />)} {labels.title}
          </OpsText>
          {subtitle && (
            <OpsText
              kind="secondary"
              component="p"
              data-testid={`${testId}-details-subtitle`}
              data-test-id={`${testId}-details-subtitle`}
            >
              {subtitle}
            </OpsText>
          )}
        </header>

        {fields([
          ["name", labels.name, data.name],
          ["type", labels.type, data.type],
          ["length", labels.length, data.length != null ? `${data.length} cm` : undefined],
          ["breadth", labels.breadth, data.breadth != null ? `${data.breadth} cm` : undefined],
          ["height", labels.height, data.height != null ? `${data.height} cm` : undefined],
          ["maxWeight", labels.maxWeight, data.maxWeight != null ? `${data.maxWeight} kg` : undefined],
          ["capacity", labels.capacity, data.capacity != null ? `${data.capacity} items` : undefined],
          ["packingWeightLimit", labels.packingWeightLimit, data.packingWeightLimit != null ? `${data.packingWeightLimit} kg` : undefined],
          ["currency", labels.currency, data.currency],
          ["pricePerUnit", labels.pricePerUnit, data.pricePerUnit != null ? `${data.currency === "USD" ? "$" : ""}${data.pricePerUnit}` : undefined],
        ])}

        <div className={styles.flags} data-testid={`${testId}-flags`} data-test-id={`${testId}-flags`}>
          <GridChip
            label={data.type}
            tone={data.type.toLowerCase().includes("fragile") ? "rose" : "teal"}
            size="small"
            testId={`${testId}-flag-type`}
          />
          {data.maxWeight != null && (
            <GridChip
              label={`${labels.maxWeight}: ${data.maxWeight} kg`}
              tone="slate"
              size="small"
              testId={`${testId}-flag-max-weight`}
            />
          )}
          {data.capacity != null && (
            <GridChip
              label={`${labels.capacity}: ${data.capacity} items`}
              tone="slate"
              size="small"
              testId={`${testId}-flag-capacity`}
            />
          )}
          {data.packingWeightLimit != null && (
            <GridChip
              label={`${labels.packingWeightLimit}: ${data.packingWeightLimit} kg`}
              tone="slate"
              size="small"
              testId={`${testId}-flag-packing-weight-limit`}
            />
          )}
        </div>
      </section>

      {/* Master Card 2: Package Images */}
      {data.images && (
        <section className={styles.card} data-testid={`${testId}-images`} data-test-id={`${testId}-images`}>
          <header className={styles.header}>
            <OpsText
              kind="heading"
              component="h3"
              data-testid={`${testId}-images-title`}
              data-test-id={`${testId}-images-title`}
            >
              {resolveOpsIcon(icons?.images, <PhotoLibraryOutlinedIcon />)} {labels.images}
            </OpsText>
            {labels.imagesSubtitle && (
              <OpsText
                kind="secondary"
                component="p"
                data-testid={`${testId}-images-subtitle`}
                data-test-id={`${testId}-images-subtitle`}
              >
                {labels.imagesSubtitle}
              </OpsText>
            )}
          </header>
          <ProductDetailsPhotoGallery
            labels={imageGalleryLabels}
            images={data.images}
            style={{ padding: 0, border: 0, borderRadius: 0, background: "transparent" }}
            testId={`${testId}-photo-gallery`}
          />
        </section>
      )}

      {/* Master Card 3: Stock Locations & Inventory */}
      {data.locations && (
        <section className={styles.card} data-testid={`${testId}-locations`} data-test-id={`${testId}-locations`}>
          <header className={styles.header}>
            <OpsText
              kind="heading"
              component="h3"
              data-testid={`${testId}-locations-title`}
              data-test-id={`${testId}-locations-title`}
            >
              {resolveOpsIcon(icons?.locations, <WarehouseOutlinedIcon />)} {labels.locations}
            </OpsText>
            {labels.locationsSubtitle && (
              <OpsText
                kind="secondary"
                component="p"
                data-testid={`${testId}-locations-subtitle`}
                data-test-id={`${testId}-locations-subtitle`}
              >
                {labels.locationsSubtitle}
              </OpsText>
            )}
          </header>
          <ProductStockLocationList
            labels={locationLabels}
            locations={data.locations}
            inventoryDialog={inventoryDialog}
            minHeight={360}
            maxHeight={420}
            showTitle={false}
            disabledBgCard
            testId={`${testId}-stock-locations`}
          />
        </section>
      )}

      {(purchaseOrdersContent || ordersContent) && (
        <section
          className={styles.card}
          data-testid={`${testId}-orders-and-purchase-orders`}
          data-test-id={`${testId}-orders-and-purchase-orders`}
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
          </div>
        </section>
      )}

      {/* Master Card 4: Notes */}
      <section className={styles.card} data-testid={`${testId}-notes`} data-test-id={`${testId}-notes`}>
        <header className={styles.header}>
          <OpsText
            kind="heading"
            component="h3"
            data-testid={`${testId}-notes-title`}
            data-test-id={`${testId}-notes-title`}
          >
            {resolveOpsIcon(icons?.notes, <NotesOutlinedIcon />)} {labels.notesTitle}
          </OpsText>
          {labels.notesSubtitle && (
            <OpsText
              kind="secondary"
              component="p"
              data-testid={`${testId}-notes-subtitle`}
              data-test-id={`${testId}-notes-subtitle`}
            >
              {labels.notesSubtitle}
            </OpsText>
          )}
        </header>
        <div className={styles.notesCard} data-testid={`${testId}-notes-field`} data-test-id={`${testId}-notes-field`}>
          <p className={styles.notes} data-testid={`${testId}-notes-value`} data-test-id={`${testId}-notes-value`}>
            {format(data.notes)}
          </p>
        </div>
      </section>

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

export default ViewPackageDetails;
