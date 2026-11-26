import { useState, type ReactNode } from "react";
import DOMPurify from "dompurify";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import AssignmentReturnOutlinedIcon from "@mui/icons-material/AssignmentReturnOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import PriceChangeOutlinedIcon from "@mui/icons-material/PriceChangeOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import { GridChip } from "../Grid/GridChip";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import type { GridProductItemData } from "../Grid/GridProductItemCell";
import { OpsPressable } from "../Primitives/inputs";
import { OpsText } from "../Primitives/typography";
import { type ProductImageGalleryLabels } from "./ProductImageGallery";
import { ProductDetailsPhotoGallery } from "./ProductDetailsPhotoGallery";
import { OpsViewSchemaRenderer, type OpsChipConfig, type OpsViewCardConfig } from "../Content/OpsViewSchemaRenderer";
import { ProductDetailsCard } from "./ProductDetailsCard";
import { ProductStockLocationList, type ProductStockLocationListLabels } from "../FulfillmentCenters/ProductStockLocationList";
import { resolveOpsIcon } from "../../utils/iconResolver";
import styles from "../../styles/viewProductDetails.module.scss";

export interface ViewProductVariant extends GridProductItemData {
  availableQuantity?: number;
  countryOfManufactureFlag?: string;
}

/** Product form values displayed by the read-only view. */
export interface ViewProductDetailsData {
  productId?: number;
  title?: string;
  brand?: string;
  taxCategory?: string;
  categoryFullPath?: string;
  isFragile?: boolean;
  requiresShipping?: boolean;
  isHazardous?: boolean;
  isAlcohol?: boolean;
  minOrderQuantity?: number;
  maxOrderQuantity?: number;
  returnWindowDays?: number;
  warrantyInformation?: string;
  returnPolicy?: string;
  notes?: string;
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
  variants: readonly ViewProductVariant[];
}

export interface ViewProductDetailsLabels {
  productTitle: string;
  productSubtitle: string;
  variantsTitle: string;
  variantsSubtitle: string;
  variantDetailsTitle: string;
  notesTitle: string;
  notesSubtitle: string;
  audit: AuditTrailCardLabels;
  pricingTitle: string;
  availabilityTitle: string;
  imagesTitle: string;
  warrantyTitle: string;
  returnPolicyTitle: string;
  descriptionTitle: string;
  modificationTitle: string;
  variantNotesTitle: string;
  variantTemplate: string;
  expandVariantTemplate: string;
  collapseVariantTemplate: string;
  locationTemplate: string;
  emptyVariants: string;
  emptyValue: string;
  yes: string;
  no: string;
  fields: {
    title: string; brand: string; taxCategory: string; category: string;
    isFragile: string; requiresShipping: string; isHazardous: string; isAlcohol: string;
    minOrderQuantity: string; maxOrderQuantity: string; returnWindowDays: string;
    sizeLabel: string; sku: string; color: string; colorLabel: string; certificate: string;
    hsCode: string; expiryDate: string; dateOfManufacture: string; condition: string;
    countryOfManufacture: string; model: string; upc: string; itemModified: string;
    currency: string; price: string; discount: string; isDiscountPercent: string;
    length: string; breadth: string; height: string; weightKgs: string;
    availableQuantity: string; itemAvailableFrom: string; itemAvailableFromTimezone: string;
  };
}

export interface ViewProductDetailsProps {
  /** Optional schema-driven cards configuration (centralized OpsViewSchemaRenderer). */
  cards?: readonly OpsViewCardConfig[];
  data: ViewProductDetailsData | Record<string, unknown>;
  /** Optional per-card icon overrides keyed by card id (`product-details`, `product-variants`, `product-notes`, `product-audit`). */
  icons?: Partial<Record<string, ReactNode | string>>;
  labels?: ViewProductDetailsLabels;
  imageGalleryLabels: ProductImageGalleryLabels;
  locationLabels: ProductStockLocationListLabels;
  auditLabels?: AuditTrailCardLabels;
  expandedVariantIds?: readonly (string | number)[];
  onExpandedVariantIdsChange?: (ids: readonly (string | number)[]) => void;
  onImageClick?: (image: { key: string; label: string; url: string; index: number }) => void;
  onChipClick?: (chip: OpsChipConfig, fieldName: string) => void;
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
  className?: string;
}

const interpolate = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

function RichValue({ title, html, emptyValue, icon }: { title: string; html?: string; emptyValue: string; icon: JSX.Element }): JSX.Element {
  return <section className={styles.richValue}>
    <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}>{icon}<span>{title}</span></OpsText>
    {html?.trim() ? <div className={styles.richContent} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} /> : <span className={styles.empty}>{emptyValue}</span>}
  </section>;
}

/** Read-only product details, variants, policies, images, and inventory. */
export function ViewProductDetails({
  cards,
  data,
  icons,
  labels,
  imageGalleryLabels,
  locationLabels,
  auditLabels,
  expandedVariantIds,
  onExpandedVariantIdsChange,
  onImageClick,
  onChipClick,
  onCustomConsoleLog,
  className,
}: Readonly<ViewProductDetailsProps>): JSX.Element {
  if (cards) {
    return (
      <OpsViewSchemaRenderer
        cards={cards}
        data={data as Record<string, unknown>}
        icons={icons}
        emptyValue={labels?.emptyValue}
        yesLabel={labels?.yes}
        noLabel={labels?.no}
        imageGalleryLabels={imageGalleryLabels}
        locationLabels={locationLabels}
        auditLabels={auditLabels ?? labels?.audit}
        expandedIds={expandedVariantIds}
        onExpandedIdsChange={onExpandedVariantIdsChange}
        onImageClick={onImageClick}
        onChipClick={onChipClick}
        onCustomConsoleLog={onCustomConsoleLog}
        className={className}
        testId="view-product-details"
      />
    );
  }
  const typedData = data as ViewProductDetailsData;
  const resolvedLabels = labels!;
  return (
    <LegacyViewProductDetails
      data={typedData}
      icons={icons}
      labels={resolvedLabels}
      imageGalleryLabels={imageGalleryLabels}
      locationLabels={locationLabels}
      expandedVariantIds={expandedVariantIds}
      onExpandedVariantIdsChange={onExpandedVariantIdsChange}
      className={className}
    />
  );
}

function LegacyViewProductDetails({ data, icons, labels, imageGalleryLabels, locationLabels, expandedVariantIds, onExpandedVariantIdsChange, className }: Readonly<{
  data: ViewProductDetailsData;
  icons?: Partial<Record<string, ReactNode | string>>;
  labels: ViewProductDetailsLabels;
  imageGalleryLabels: ProductImageGalleryLabels;
  locationLabels: ProductStockLocationListLabels;
  expandedVariantIds?: readonly (string | number)[];
  onExpandedVariantIdsChange?: (ids: readonly (string | number)[]) => void;
  className?: string;
}>): JSX.Element {
  const [internalExpanded, setInternalExpanded] = useState<readonly (string | number)[]>(() => data.variants.length ? [data.variants[0].productVariantId ?? 0] : []);
  const expanded = (expandedVariantIds ?? internalExpanded).slice(0, 1);
  const format = (value: unknown): string => value == null || value === "" ? labels.emptyValue : typeof value === "boolean" ? (value ? labels.yes : labels.no) : String(value);
  const fields = (values: readonly [string, unknown][]) => <dl className={styles.fields}>
    {values.map(([label, value], index) => <div className={styles.field} key={`${label}-${index}`}><dt>{label}</dt><dd>{format(value)}</dd></div>)}
  </dl>;
  const toggle = (id: string | number) => {
    const next = expanded.includes(id) ? [] : [id];
    if (expandedVariantIds == null) setInternalExpanded(next);
    onExpandedVariantIdsChange?.(next);
  };
  const f = labels.fields;

  return <div className={`${styles.root} ${className ?? ""}`.trim()} data-test-id="view-product-details">
    <ProductDetailsCard title={labels.productTitle} subtitle={labels.productSubtitle} icon={resolveOpsIcon(icons?.["product-details"] ?? icons?.details, <Inventory2OutlinedIcon />)}>
      {fields([[f.title, data.title], [f.brand, data.brand], [f.taxCategory, data.taxCategory], [f.category, data.categoryFullPath], [f.minOrderQuantity, data.minOrderQuantity], [f.maxOrderQuantity, data.maxOrderQuantity], [f.returnWindowDays, data.returnWindowDays]])}
      <div className={styles.flags}>
        {([[f.isFragile, data.isFragile], [f.requiresShipping, data.requiresShipping], [f.isHazardous, data.isHazardous], [f.isAlcohol, data.isAlcohol]] as const).map(([label, value]) => <GridChip key={label} label={`${label}: ${format(value)}`} tone={value ? "green" : "slate"} size="small" />)}
      </div>
      <div className={styles.richGrid}><RichValue icon={<VerifiedUserOutlinedIcon aria-hidden="true" />} title={labels.warrantyTitle} html={data.warrantyInformation} emptyValue={labels.emptyValue} /><RichValue icon={<AssignmentReturnOutlinedIcon aria-hidden="true" />} title={labels.returnPolicyTitle} html={data.returnPolicy} emptyValue={labels.emptyValue} /></div>
    </ProductDetailsCard>

    <ProductDetailsCard title={labels.variantsTitle} subtitle={labels.variantsSubtitle} icon={resolveOpsIcon(icons?.["product-variants"] ?? icons?.variants, <SellOutlinedIcon />)}>
      {data.variants.length === 0 && <p className={styles.empty}>{labels.emptyVariants}</p>}
      {data.variants.map((variant, index) => {
        const id = variant.productVariantId ?? index;
        const isExpanded = expanded.includes(id);
        const name = interpolate(labels.variantTemplate, { index: index + 1, size: variant.sizeLabel ?? "", color: variant.colorLabel ?? "" });
        const buttonLabel = interpolate(isExpanded ? labels.collapseVariantTemplate : labels.expandVariantTemplate, { variant: name, index: index + 1 });
        const locations = variant.pickupLocations?.length ? variant.pickupLocations.map((location, locationIndex) => ({
          id: location.pickupLocationId ?? location.pickupLocation?.pickupLocationId ?? locationIndex,
          name: location.locationName ?? location.addressNickName ?? location.pickupLocation?.addressNickName ?? interpolate(labels.locationTemplate, { id: location.pickupLocationId ?? locationIndex + 1 }),
          quantity: location.availableStock,
          packageQuantity: location.packageQuantity,
        })) : Object.entries(variant.pickupLocationQuantities ?? {}).map(([locationId, quantity]) => ({ id: locationId, name: interpolate(labels.locationTemplate, { id: locationId }), quantity }));
        return <section className={`${styles.variant} ${isExpanded ? styles.variantExpanded : ""}`} key={id}>
          <OpsPressable type="button" className={styles.variantToggle} aria-expanded={isExpanded} aria-label={buttonLabel} onClick={() => toggle(id)}>
            {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}<span>{name}</span>
          </OpsPressable>
          {isExpanded && <div className={styles.variantContent}>
            <section className={`${styles.variantSection} ${styles.variantMetadata}`}>
              <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}><InfoOutlinedIcon aria-hidden="true" /><span>{labels.variantDetailsTitle}</span></OpsText>
              {fields([[f.sizeLabel, variant.sizeLabel], [f.sku, variant.sku], [f.color, variant.color], [f.colorLabel, variant.colorLabel], [f.certificate, variant.certificate], [f.hsCode, variant.hsCode], [f.expiryDate, variant.expiryDate], [f.dateOfManufacture, variant.dateOfManufacture], [f.condition, variant.condition], [f.countryOfManufacture, [variant.countryOfManufactureFlag, variant.countryOfManufacture].filter(Boolean).join(" ")], [f.model, variant.model], [f.upc, variant.upc], [f.itemModified, variant.itemModified]])}
              <div className={styles.richGrid}>
                <RichValue icon={<EditNoteOutlinedIcon aria-hidden="true" />} title={labels.modificationTitle} html={variant.modificationHtml} emptyValue={labels.emptyValue} />
                <RichValue icon={<DescriptionOutlinedIcon aria-hidden="true" />} title={labels.descriptionTitle} html={variant.descriptionHtml} emptyValue={labels.emptyValue} />
              </div>
            </section>
            <section className={styles.variantSection}>
              <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}><PriceChangeOutlinedIcon aria-hidden="true" /><span>{labels.pricingTitle}</span></OpsText>
              {fields([[f.currency, variant.currency], [f.price, variant.price], [f.discount, variant.discount], [f.isDiscountPercent, variant.isDiscountPercent], [f.length, variant.length], [f.breadth, variant.breadth], [f.height, variant.height], [f.weightKgs, variant.weightKgs], ...(data.requiresShipping === false ? [[f.availableQuantity, variant.availableQuantity] as [string, unknown]] : [])])}
            </section>
            <section className={styles.variantSection}>
              <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}><EventAvailableOutlinedIcon aria-hidden="true" /><span>{labels.availabilityTitle}</span></OpsText>
              {fields([[f.itemAvailableFrom, variant.itemAvailableFrom], [f.itemAvailableFromTimezone, variant.itemAvailableFromTimezone]])}
            </section>
            {data.requiresShipping !== false && <section className={styles.variantSection}><ProductStockLocationList locations={locations} labels={locationLabels} maxHeight={240} /></section>}
            <ProductDetailsPhotoGallery sectionTitle={labels.imagesTitle} labels={imageGalleryLabels} images={variant.images} productId={data.productId} variantId={variant.productVariantId} variantLabel={name} title={data.title} />
            <section className={`${styles.variantSection} ${styles.note}`}>
              <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}><NotesOutlinedIcon aria-hidden="true" /><span>{labels.variantNotesTitle}</span></OpsText>
              <span>{format(variant.notes)}</span>
            </section>
          </div>}
        </section>;
      })}
    </ProductDetailsCard>

    <ProductDetailsCard title={labels.notesTitle} subtitle={labels.notesSubtitle} icon={resolveOpsIcon(icons?.["product-notes"] ?? icons?.notes, <NotesOutlinedIcon />)}><p className={styles.notes}>{format(data.notes)}</p></ProductDetailsCard>
    <AuditTrailCard
      createdBy={data.createdBy}
      createdAt={data.createdAt}
      modifiedBy={data.modifiedBy}
      modifiedAt={data.modifiedAt}
      labels={labels.audit}
      icon={resolveOpsIcon(icons?.["product-audit"] ?? icons?.audit)}
      testId="view-product-audit"
    />
  </div>;
}

export default ViewProductDetails;
