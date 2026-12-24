import { useState, type CSSProperties, type ReactNode } from "react";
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
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import PriceChangeOutlinedIcon from "@mui/icons-material/PriceChangeOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import { GridChip } from "../Grid/GridChip";
import { AuditTrailCard } from "../Grid/AuditTrailCard";
import { OpsPressable } from "../Primitives/inputs";
import { OpsText } from "../Primitives/typography";
import { type ProductImageGalleryLabels } from "./ProductImageGallery";
import { ProductDetailsPhotoGallery } from "./ProductDetailsPhotoGallery";
import { OpsViewSchemaRenderer } from "../Content/OpsViewSchemaRenderer";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
import { ProductDetailsCard } from "./ProductDetailsCard";
import { ProductReview, type ProductReviewProps } from "./ProductReview";
import { ReturnPolicyCard, WarrantyInformationCard } from "./ProductPolicyCards";
import { ProductStockLocationList, type ProductStockLocationListLabels } from "../FulfillmentCenters/ProductStockLocationList";
import type { PickupLocationInventoryDialogOptions } from "../FulfillmentCenters/PickupLocationInventoryGrid";
import {
  DEFAULT_AUDIT_TRAIL_LABELS,
  DEFAULT_IMAGE_GALLERY_LABELS,
  DEFAULT_PRODUCT_STOCK_LOCATION_LABELS,
} from "../Tables/defaultGridLabels";
import { resolveOpsIcon } from "../../utils/iconResolver";
import styles from "../../styles/viewProductDetails.module.scss";

export type {
  ViewProductVariant,
  ViewProductDetailsData,
  ViewProductDetailsLabels,
} from "./productTypes";
import type {
  ViewProductDetailsData,
  ViewProductDetailsLabels,
} from "./productTypes";

import type { OpsViewDetailField, OpsViewDetailsBaseProps } from "../../models";

export interface ViewProductDetailsProps
  extends Omit<
    OpsViewDetailsBaseProps<ViewProductDetailsData | Record<string, unknown>>,
    "expandedIds" | "onExpandedIdsChange"
  > {
  labels?: ViewProductDetailsLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  locationLabels?: ProductStockLocationListLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  /** Optional product reviews, rendered in a separate card with store access. */
  productReview?: Omit<ProductReviewProps, "mode">;
  /** Optional PurchaseOrderGrid rendered inside the shared Orders & Purchase Orders master card. */
  purchaseOrdersContent?: ReactNode;
  /** Optional OrderGrid rendered inside the shared Orders & Purchase Orders master card. */
  ordersContent?: ReactNode;
  ordersAndPurchaseOrdersTitle?: string;
  ordersAndPurchaseOrdersSubtitle?: string;
  expandedVariantIds?: readonly (string | number)[];
  onExpandedVariantIdsChange?: (ids: readonly (string | number)[]) => void;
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
  detailFields,
  labels,
  imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
  locationLabels = DEFAULT_PRODUCT_STOCK_LOCATION_LABELS,
  inventoryDialog,
  productReview,
  purchaseOrdersContent,
  ordersContent,
  ordersAndPurchaseOrdersTitle = "Orders & Purchase Orders",
  ordersAndPurchaseOrdersSubtitle = "Orders and purchase orders that include at least one variant of this product.",
  auditLabels = DEFAULT_AUDIT_TRAIL_LABELS,
  expandedVariantIds,
  onExpandedVariantIdsChange,
  onImageClick,
  onChipClick,
  className,
  style,
  testId = "view-product-details",
  disabledBgCard = false,
}: Readonly<ViewProductDetailsProps>): JSX.Element {
  const reviewCard = productReview ? <div className={styles.productReviewSection} data-testid={`${testId}-product-review`}>
    <ProductReview {...productReview} mode="store" />
  </div> : null;
  if (cards) {
    const ordersAndPoCard = (purchaseOrdersContent || ordersContent) ? (
      <ProductDetailsCard
        testId={`${testId}-orders-and-purchase-orders`}
        title={ordersAndPurchaseOrdersTitle}
        subtitle={ordersAndPurchaseOrdersSubtitle}
        icon={resolveOpsIcon(icons?.["product-orders"], <ReceiptLongOutlinedIcon />)}
      >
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
      </ProductDetailsCard>
    ) : null;

    const notesIdx = ordersAndPoCard ? cards.findIndex((c) => c.id === "product-notes") : -1;
    const beforeCards = notesIdx >= 0 ? cards.slice(0, notesIdx) : cards;
    const afterCards = notesIdx >= 0 ? cards.slice(notesIdx) : [];

    const sharedRendererProps = {
      data: data as Record<string, unknown>,
      detailFields,
      icons,
      emptyValue: labels?.emptyValue,
      yesLabel: labels?.yes,
      noLabel: labels?.no,
      imageGalleryLabels,
      locationLabels,
      inventoryDialog,
      auditLabels: auditLabels ?? labels?.audit,
      expandedIds: expandedVariantIds,
      onExpandedIdsChange: onExpandedVariantIdsChange,
      onImageClick,
      onChipClick,
      className,
      testId,
    };

    return (
      <div className={disabledBgCard ? styles.rootDisabledBgCard : undefined} style={{ width: "100%", minWidth: 0, display: "grid", gap: 16, ...style }}>
        <OpsViewSchemaRenderer cards={beforeCards} {...sharedRendererProps} />
        {ordersAndPoCard}
        {afterCards.length > 0 && <OpsViewSchemaRenderer cards={afterCards} {...sharedRendererProps} />}
        {reviewCard}
      </div>
    );
  }
  const typedData = data as ViewProductDetailsData;
  const resolvedLabels = labels!;
  return (
    <LegacyViewProductDetails
      data={typedData}
      icons={icons}
      detailFields={detailFields}
      labels={resolvedLabels}
      imageGalleryLabels={imageGalleryLabels}
      locationLabels={locationLabels}
      inventoryDialog={inventoryDialog}
      purchaseOrdersContent={purchaseOrdersContent}
      ordersContent={ordersContent}
      ordersAndPurchaseOrdersTitle={ordersAndPurchaseOrdersTitle}
      ordersAndPurchaseOrdersSubtitle={ordersAndPurchaseOrdersSubtitle}
      expandedVariantIds={expandedVariantIds}
      onExpandedVariantIdsChange={onExpandedVariantIdsChange}
      className={className}
      style={style}
      testId={testId}
      disabledBgCard={disabledBgCard}
      reviewCard={reviewCard}
    />
  );
}

function LegacyViewProductDetails({ data, icons, labels, detailFields: suppliedDetailFields, imageGalleryLabels, locationLabels, inventoryDialog, purchaseOrdersContent, ordersContent, ordersAndPurchaseOrdersTitle = "Orders & Purchase Orders", ordersAndPurchaseOrdersSubtitle = "Orders and purchase orders that include at least one variant of this product.", expandedVariantIds, onExpandedVariantIdsChange, className, style, testId = "view-product-details", disabledBgCard = false, reviewCard }: Readonly<{
  data: ViewProductDetailsData;
  icons?: Partial<Record<string, ReactNode | string>>;
  detailFields?: readonly OpsViewDetailField[];
  labels: ViewProductDetailsLabels;
  imageGalleryLabels: ProductImageGalleryLabels;
  locationLabels: ProductStockLocationListLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  purchaseOrdersContent?: ReactNode;
  ordersContent?: ReactNode;
  ordersAndPurchaseOrdersTitle?: string;
  ordersAndPurchaseOrdersSubtitle?: string;
  expandedVariantIds?: readonly (string | number)[];
  onExpandedVariantIdsChange?: (ids: readonly (string | number)[]) => void;
  className?: string;
  style?: CSSProperties;
  testId?: string;
  disabledBgCard?: boolean;
  reviewCard?: ReactNode;
}>): JSX.Element {
  const [internalExpanded, setInternalExpanded] = useState<readonly (string | number)[]>(() => data.variants.length ? [data.variants[0].productVariantId ?? 0] : []);
  const expanded = (expandedVariantIds ?? internalExpanded).slice(0, 1);
  const format = (value: unknown): string => value == null || value === "" ? labels.emptyValue : typeof value === "boolean" ? (value ? labels.yes : labels.no) : String(value);
  const fields = (values: readonly (readonly [string, unknown] | readonly [string, string, unknown])[]) => <dl className={styles.fields}>
    {values.map((entry, index) => {
      const [fieldName, label, value] = entry.length === 3
        ? entry as readonly [string, string, unknown]
        : ["", entry[0], entry[1]] as const;
      const icon = fieldName ? resolveOpsIcon(icons?.[fieldName]) : null;
      return <div className={styles.field} key={`${label}-${index}`}>
        <dt><span className={styles.fieldLabel}>
          {icon != null && <span className={styles.fieldLabelIcon} aria-hidden="true">{icon}</span>}
          <span>{label}</span>
        </span></dt>
        <dd>{format(value)}</dd>
      </div>;
    })}
  </dl>;
  const toggle = (id: string | number) => {
    const next = expanded.includes(id) ? [] : [id];
    if (expandedVariantIds == null) setInternalExpanded(next);
    onExpandedVariantIdsChange?.(next);
  };
  const f = labels.fields;
  const detailFields = suppliedDetailFields ?? [
    { id: "title", title: f.title, value: data.title ?? labels.emptyValue, icon: icons?.title },
    { id: "brand", title: f.brand, value: data.brand ?? labels.emptyValue, icon: icons?.brand },
    { id: "taxCategory", title: f.taxCategory, value: data.taxCategory ?? labels.emptyValue, icon: icons?.taxCategory },
    { id: "categoryFullPath", title: f.category, value: data.categoryFullPath ?? labels.emptyValue, icon: icons?.categoryFullPath },
    { id: "minOrderQuantity", title: f.minOrderQuantity, value: data.minOrderQuantity ?? labels.emptyValue, icon: icons?.minOrderQuantity },
    { id: "maxOrderQuantity", title: f.maxOrderQuantity, value: data.maxOrderQuantity ?? labels.emptyValue, icon: icons?.maxOrderQuantity },
    { id: "returnWindowDays", title: f.returnWindowDays, value: data.returnWindowDays ?? labels.emptyValue, icon: icons?.returnWindowDays },
  ];

  return <div className={`${styles.root} ${disabledBgCard ? styles.rootDisabledBgCard : ""} ${className ?? ""}`.trim()} style={style} data-test-id={testId} data-testid={testId}>
    <OpsViewDetailFields fields={detailFields} testId={`${testId}-detail-fields`} />
    <ProductDetailsCard testId={`${testId}-product-details`} title={labels.productTitle} subtitle={labels.productSubtitle} icon={resolveOpsIcon(icons?.["product-details"] ?? icons?.details, <Inventory2OutlinedIcon />)}>
      <div className={styles.flags} data-test-id={`${testId}-flags`} data-testid={`${testId}-flags`}>
        {([[f.isFragile, data.isFragile], [f.requiresShipping, data.requiresShipping], [f.isHazardous, data.isHazardous], [f.isAlcohol, data.isAlcohol]] as const).map(([label, value]) => <GridChip key={label} label={`${label}: ${format(value)}`} tone={value ? "green" : "slate"} size="small" />)}
      </div>
      <div className={styles.richGrid}>
        <WarrantyInformationCard
          title={labels.warrantyTitle}
          html={data.warrantyInformation}
          emptyValue={labels.emptyValue}
          icon={resolveOpsIcon(icons?.warranty, <VerifiedUserOutlinedIcon aria-hidden="true" />)}
          testId={`${testId}-warranty-information`}
        />
        <ReturnPolicyCard
          title={labels.returnPolicyTitle}
          html={data.returnPolicy}
          emptyValue={labels.emptyValue}
          icon={resolveOpsIcon(icons?.returns, <AssignmentReturnOutlinedIcon aria-hidden="true" />)}
          testId={`${testId}-return-policy`}
        />
      </div>
    </ProductDetailsCard>

    <ProductDetailsCard testId={`${testId}-product-variants`} title={labels.variantsTitle} subtitle={labels.variantsSubtitle} icon={resolveOpsIcon(icons?.["product-variants"] ?? icons?.variants, <SellOutlinedIcon />)}>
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
          productCount: location.productCount,
          packageCount: location.packageCount,
          packageQuantity: location.packageQuantity,
        })) : Object.entries(variant.pickupLocationQuantities ?? {}).map(([locationId, quantity]) => ({ id: locationId, name: interpolate(labels.locationTemplate, { id: locationId }), quantity }));
        return <section className={`${styles.variant} ${isExpanded ? styles.variantExpanded : ""}`} key={id} data-test-id={`${testId}-variant-${id}`} data-testid={`${testId}-variant-${id}`}>
          <OpsPressable type="button" className={styles.variantToggle} data-test-id={`${testId}-variant-toggle-${id}`} data-testid={`${testId}-variant-toggle-${id}`} aria-expanded={isExpanded} aria-label={buttonLabel} onClick={() => toggle(id)}>
            {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}<span>{name}</span>
          </OpsPressable>
          {isExpanded && <div className={styles.variantContent} data-test-id={`${testId}-variant-content-${id}`} data-testid={`${testId}-variant-content-${id}`}>
            <section className={`${styles.variantSection} ${styles.variantMetadata}`} data-test-id={`${testId}-variant-${id}-details`} data-testid={`${testId}-variant-${id}-details`}>
              <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}><InfoOutlinedIcon aria-hidden="true" /><span>{labels.variantDetailsTitle}</span></OpsText>
              {fields([["sizeLabel", f.sizeLabel, variant.sizeLabel], ["sku", f.sku, variant.sku], ["color", f.color, variant.color], ["colorLabel", f.colorLabel, variant.colorLabel], [f.certificate, variant.certificate], ["hsCode", f.hsCode, variant.hsCode], [f.expiryDate, variant.expiryDate], [f.dateOfManufacture, variant.dateOfManufacture], ["condition", f.condition, variant.condition], [f.countryOfManufacture, [variant.countryOfManufactureFlag, variant.countryOfManufacture].filter(Boolean).join(" ")], [f.model, variant.model], [f.upc, variant.upc], [f.itemModified, variant.itemModified]])}
              <div className={styles.richGrid}>
                <RichValue icon={<EditNoteOutlinedIcon aria-hidden="true" />} title={labels.modificationTitle} html={variant.modificationHtml} emptyValue={labels.emptyValue} />
                <RichValue icon={<DescriptionOutlinedIcon aria-hidden="true" />} title={labels.descriptionTitle} html={variant.descriptionHtml} emptyValue={labels.emptyValue} />
              </div>
            </section>
            <section className={styles.variantSection} data-test-id={`${testId}-variant-${id}-pricing`} data-testid={`${testId}-variant-${id}-pricing`}>
              <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}><PriceChangeOutlinedIcon aria-hidden="true" /><span>{labels.pricingTitle}</span></OpsText>
              {fields([[f.currency, variant.currency], ["price", f.price, variant.price], [f.discount, variant.discount], [f.isDiscountPercent, variant.isDiscountPercent], [f.length, variant.length], [f.breadth, variant.breadth], [f.height, variant.height], [f.weightKgs, variant.weightKgs], ...(data.requiresShipping === false ? [[f.availableQuantity, variant.availableQuantity] as [string, unknown]] : [])])}
            </section>
            <section className={styles.variantSection} data-test-id={`${testId}-variant-${id}-availability`} data-testid={`${testId}-variant-${id}-availability`}>
              <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}><EventAvailableOutlinedIcon aria-hidden="true" /><span>{labels.availabilityTitle}</span></OpsText>
              {fields([[f.itemAvailableFrom, variant.itemAvailableFrom], [f.itemAvailableFromTimezone, variant.itemAvailableFromTimezone]])}
            </section>
            {data.requiresShipping !== false && <section className={styles.variantSection}><ProductStockLocationList testId={`${testId}-variant-${id}-locations`} locations={locations} labels={locationLabels} inventoryDialog={inventoryDialog} minHeight={360} maxHeight={420} disabledBgCard /></section>}
            <ProductDetailsPhotoGallery testId={`${testId}-variant-${id}-gallery`} labels={imageGalleryLabels} images={variant.images} productId={data.productId} variantId={variant.productVariantId} sizeLabel={variant.sizeLabel} colorLabel={variant.colorLabel} color={variant.color} packageType={variant.packageType ?? variant.packagingLabel ?? variant.packagingType} />
            <section className={`${styles.variantSection} ${styles.note}`} data-test-id={`${testId}-variant-${id}-notes`} data-testid={`${testId}-variant-${id}-notes`}>
              <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}><NotesOutlinedIcon aria-hidden="true" /><span>{labels.variantNotesTitle}</span></OpsText>
              <span>{format(variant.notes)}</span>
            </section>
          </div>}
        </section>;
      })}
    </ProductDetailsCard>

    {(purchaseOrdersContent || ordersContent) && (
      <ProductDetailsCard
        testId={`${testId}-orders-and-purchase-orders`}
        title={ordersAndPurchaseOrdersTitle}
        subtitle={ordersAndPurchaseOrdersSubtitle}
        icon={resolveOpsIcon(icons?.["product-orders"], <ReceiptLongOutlinedIcon />)}
      >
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
      </ProductDetailsCard>
    )}
    <ProductDetailsCard testId={`${testId}-product-notes`} title={labels.notesTitle} subtitle={labels.notesSubtitle} icon={resolveOpsIcon(icons?.["product-notes"] ?? icons?.notes, <NotesOutlinedIcon />)}>
      <div className={styles.notesCard} data-testid={`${testId}-product-notes-content`} data-test-id={`${testId}-product-notes-content`}>
        <p className={styles.notes} data-testid={`${testId}-product-notes-value`} data-test-id={`${testId}-product-notes-value`}>{format(data.notes)}</p>
      </div>
    </ProductDetailsCard>
    {reviewCard}
    <AuditTrailCard
      createdBy={data.createdBy}
      createdAt={data.createdAt}
      modifiedBy={data.modifiedBy}
      modifiedAt={data.modifiedAt}
      labels={labels.audit}
      icon={resolveOpsIcon(icons?.["product-audit"] ?? icons?.audit)}
      testId={`${testId}-product-audit`}
    />
  </div>;
}

export default ViewProductDetails;
