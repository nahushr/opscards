import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PhotoLibraryOutlinedIcon from "@mui/icons-material/PhotoLibraryOutlined";
import WarehouseOutlinedIcon from "@mui/icons-material/WarehouseOutlined";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import { GridChip } from "../Grid/GridChip";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { OpsText } from "../Primitives/typography";
import { ProductDetailsPhotoGallery } from "../Products/ProductDetailsPhotoGallery";
import { ProductStockLocationList, type ProductStockLocation, type ProductStockLocationListLabels } from "../FulfillmentCenters/ProductStockLocationList";
import type { ProductGalleryImageSource, ProductImageGalleryLabels } from "../Products/ProductImageGallery";
import styles from "../../styles/viewProductDetails.module.scss";

export interface ViewPackageDetailsData {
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
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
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

export interface ViewPackageDetailsIcons {
  details?: OpsIconValue;
  images?: OpsIconValue;
  locations?: OpsIconValue;
  notes?: OpsIconValue;
  audit?: OpsIconValue;
}

export interface ViewPackageDetailsProps {
  data: ViewPackageDetailsData;
  labels: ViewPackageDetailsLabels;
  icons?: ViewPackageDetailsIcons;
  imageGalleryLabels: ProductImageGalleryLabels;
  locationLabels: ProductStockLocationListLabels;
  className?: string;
}

/** Read-only package specifications, images, and inventory by location arranged in master cards. */
export function ViewPackageDetails({
  data,
  labels,
  icons,
  imageGalleryLabels,
  locationLabels,
  className,
}: Readonly<ViewPackageDetailsProps>): JSX.Element {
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

  // Filter out any legacy "Package specifications and inventory" text
  const subtitle =
    labels.packageSubtitle ??
    (labels.description &&
    labels.description.toLowerCase().trim() !== "package specifications and inventory"
      ? labels.description
      : undefined);

  return (
    <div
      className={`${styles.root} ${className ?? ""}`.trim()}
      data-test-id="view-package-details"
    >
      {/* Master Card 1: Package Specifications */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            {resolveOpsIcon(icons?.details, <Inventory2OutlinedIcon />)} {labels.title}
          </OpsText>
          {subtitle && (
            <OpsText kind="secondary" component="p">
              {subtitle}
            </OpsText>
          )}
        </header>

        {fields([
          [labels.name, data.name],
          [labels.type, data.type],
          [labels.length, data.length != null ? `${data.length} cm` : undefined],
          [labels.breadth, data.breadth != null ? `${data.breadth} cm` : undefined],
          [labels.height, data.height != null ? `${data.height} cm` : undefined],
          [labels.maxWeight, data.maxWeight != null ? `${data.maxWeight} kg` : undefined],
          [labels.capacity, data.capacity != null ? `${data.capacity} items` : undefined],
          [labels.packingWeightLimit, data.packingWeightLimit != null ? `${data.packingWeightLimit} kg` : undefined],
          [labels.currency, data.currency],
          [labels.pricePerUnit, data.pricePerUnit != null ? `${data.currency === "USD" ? "$" : ""}${data.pricePerUnit}` : undefined],
        ])}

        <div className={styles.flags}>
          <GridChip
            label={data.type}
            tone={data.type.toLowerCase().includes("fragile") ? "rose" : "teal"}
            size="small"
          />
          {data.maxWeight != null && (
            <GridChip label={`${labels.maxWeight}: ${data.maxWeight} kg`} tone="slate" size="small" />
          )}
          {data.capacity != null && (
            <GridChip label={`${labels.capacity}: ${data.capacity} items`} tone="slate" size="small" />
          )}
          {data.packingWeightLimit != null && (
            <GridChip label={`${labels.packingWeightLimit}: ${data.packingWeightLimit} kg`} tone="slate" size="small" />
          )}
        </div>
      </section>

      {/* Master Card 2: Package Images */}
      {data.images && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.images, <PhotoLibraryOutlinedIcon />)} {labels.images}
            </OpsText>
            {labels.imagesSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.imagesSubtitle}
              </OpsText>
            )}
          </header>
          <ProductDetailsPhotoGallery
            sectionTitle={labels.images}
            labels={imageGalleryLabels}
            images={data.images}
            title={data.name}
          />
        </section>
      )}

      {/* Master Card 3: Stock Locations & Inventory */}
      {data.locations && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.locations, <WarehouseOutlinedIcon />)} {labels.locations}
            </OpsText>
            {labels.locationsSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.locationsSubtitle}
              </OpsText>
            )}
          </header>
          <ProductStockLocationList
            labels={locationLabels}
            locations={data.locations}
            maxHeight={280}
            showTitle={false}
          />
        </section>
      )}

      {/* Master Card 4: Notes */}
      <section className={styles.card}>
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

      <AuditTrailCard
        createdBy={data.createdBy}
        createdAt={data.createdAt}
        modifiedBy={data.modifiedBy}
        modifiedAt={data.modifiedAt}
        labels={labels.audit}
        icon={resolveOpsIcon(icons?.audit)}
        testId="view-package-audit"
      />
    </div>
  );
}

export default ViewPackageDetails;
