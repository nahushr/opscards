import { useMemo } from "react";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import DOMPurify from "dompurify";
import type { GridValidRowModel } from "@mui/x-data-grid";
import type { OpsViewFieldsProps } from "../../models";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
import { GridChip } from "../Grid/GridChip";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { ContactDetailsCard, type ContactDetailsCardData } from "../Grid/ContactDetailsCard";
import {
  PickupLocationInventoryGrid,
  type PickupLocationInventoryProductGridOptions,
} from "../FulfillmentCenters/PickupLocationInventoryGrid";
import { FulfillmentShipmentCard, type FulfillmentShipmentCardLabels } from "./FulfillmentShipmentCard";
import { OrderInsuranceSection } from "./OrderInsuranceSection";
import { insuranceShipments, orderInsuranceFee } from "./utils/insurance";
import type { InsuranceService } from "../../thirdPartyIntegrations/insuranceService";
import type { FulfillmentCourier, FulfillmentShipment } from "./utils/FulfillmentTypes";
import { AttachmentCards } from "../Grid/AttachmentCard";
import type { ProductGridTerms } from "../Products/ProductGrid";
import type { ProductVariantGridInfo } from "../Products/ProductVariantGridDetails";
import { OpsText } from "../Primitives/typography";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import { formatOpsPhoneDisplay } from "../../utils/formatters";
import { OrderSummaryCard, type AppliedPromoSummary, type OrderSummaryLine, type OrderSummaryLineIcons } from "./OrderSummaryCard";
import { PaymentGrid } from "../Payments/PaymentsGrid";
import type { GridPaymentDetailsData } from "../Grid/GridPaymentDetailsCell";
import type { GridPaymentCustomerSourceData } from "../Grid/GridPaymentCustomerSourceCell";
import styles from "../../styles/viewProductDetails.module.scss";

export type ViewPurchaseOrderProductGridOptions = Omit<PickupLocationInventoryProductGridOptions, "rows"> & {
  /** Optional full ProductGrid rows, matching the grid used in pickup location details. */
  rows?: readonly GridValidRowModel[];
};

export interface ViewPurchaseOrderProduct {
  productId?: number;
  sku: string;
  title: string;
  brand?: string;
  variant?: string;
  quantity: number;
  unitPrice: number;
  lineTotal?: number;
  image?: string;
  status?: string;
  category?: string;
  taxCategory?: string;
  tags?: readonly string[];
  orderWarrantyReturns?: ProductGridTerms;
  createdByUserInfo?: GridAuditActor | string | null;
  createdAt?: string;
  variants?: ProductVariantGridInfo[];
}

export interface ViewPurchaseOrderShipment extends FulfillmentShipment {
  shipmentId?: number | string;
  trackingNumber?: string;
  status?: string;
  selectedCourier?: FulfillmentCourier;
}

export interface ViewPurchaseOrderPayment extends GridPaymentDetailsData, GridPaymentCustomerSourceData {
  paymentId: number | string;
  paymentDate: string;
  paymentMethod: string;
  paymentType: string;
  entityType: string;
  description: string;
  referenceNumber?: string;
  amount: number;
  currency: string;
  paymentGateway?: string;
  entityId: number | string;
  customerName: string;
  status: string;
  createdByUser?: GridAuditActor | string | null;
  createdUser?: string | null;
}

export interface ViewPurchaseOrderAttachment {
  id?: number | string;
  name: string;
  fileName?: string;
  mimeType?: string;
  fileSize?: number;
  size?: string | number;
  url?: string;
  downloadUrl?: string;
  thumbnailUrl?: string;
}

export interface ViewPurchaseOrderDeliveryAddress {
  nickname?: string;
  nameOnAddress?: string;
  contactRole?: string;
  streetAddress?: string;
  streetAddress2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  emailOnAddress?: string;
  phoneOnAddress?: string;
}

export interface ViewPurchaseOrderFinancials {
  productsSubtotal?: number;
  totalDiscount?: number;
  appliedPromo?: AppliedPromoSummary | null;
  promoCode?: string;
  promoDiscount?: number;
  packagingFee?: number;
  totalShipping?: number;
  serviceFee?: number;
  gstAmount?: number;
  gstPercentage?: number;
  grandTotal: number;
  subtotalBeforeTax?: number;
  pendingAmount?: number;
  currency?: string;
}

export interface ViewPurchaseOrderFinancialLabels {
  productsSubtotal: string;
  totalDiscount: string;
  packagingFee: string;
  shipping: string;
  serviceFee: string;
  subtotalBeforeTax: string;
  tax: string;
  taxWithRateTemplate: string;
  grandTotal: string;
  pendingPaymentTemplate: string;
}

export interface ViewPurchaseOrderLead {
  leadId?: number | string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  title?: string;
  avatarUrl?: string;
  stage?: string;
  source?: string;
  company?: string;
  companySize?: number | string;
  annualRevenue?: string | number;
  website?: string;
  fax?: string;
  address?: ViewPurchaseOrderDeliveryAddress;
  assignedAgent?: GridAuditActor | string | null;
  labels?: readonly (string | { label: string; color?: string })[];
  notes?: string;
}

export interface ViewPurchaseOrderLeadLabels {
  leadId: string;
  jobTitle: string;
  stage: string;
  source: string;
  company: string;
  companySize: string;
  employeeCountTemplate: string;
  annualRevenue: string;
  website: string;
  fax: string;
  address: string;
  assignedAgent: string;
  notes: string;
  labels: string;
  empty: string;
}

export interface ViewPurchaseOrderAssignmentAndAudit {
  assignedTo?: GridAuditActor | string | null;
  assignedAt?: string | number | Date | null;
  createdBy?: (GridAuditActor & { createdAt?: string | number | Date | null }) | string | null;
  createdAt?: string | number | Date | null;
}

export interface ViewPurchaseOrderData {
  purchaseOrderId?: number | string;
  purchaseOrderNumber: string;
  vendorNumber: string;
  vendorName: string;
  purchaseOrderStatus: string;
  priority: string;
  currency: string;
  expectedDeliveryDate?: string | Date | null;
  paymentTerms?: string;
  termsConditionsHtml?: string;
  notes?: string;
  deliveryAddress?: ViewPurchaseOrderDeliveryAddress;
  orderSummary?: ViewPurchaseOrderFinancials;
  lead?: ViewPurchaseOrderLead;
  assignmentAndAudit?: ViewPurchaseOrderAssignmentAndAudit;
  assignedTo?: GridAuditActor | string | null;
  assignedAt?: string | number | Date | null;
  products?: readonly ViewPurchaseOrderProduct[];
  shipments?: readonly ViewPurchaseOrderShipment[];
  attachments?: readonly ViewPurchaseOrderAttachment[];
  payments?: readonly ViewPurchaseOrderPayment[];
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
  approvedBy?: GridAuditActor | string | null;
  approvedAt?: string | number | Date | null;
  approvedByUser?: GridAuditActor | string | null;
  approvedDate?: string | number | Date | null;
  rejectedBy?: GridAuditActor | string | null;
  rejectedAt?: string | number | Date | null;
  rejectedByUser?: GridAuditActor | string | null;
  rejectedDate?: string | number | Date | null;
}

export interface ViewPurchaseOrderLabels {
  title: string;
  subtitle?: string;
  termsConditionsTitle: string;
  termsConditionsSubtitle?: string;
  deliveryTitle: string;
  deliverySubtitle?: string;
  productsTitle: string;
  productsSubtitle?: string;
  shipmentsTitle: string;
  shipmentsSubtitle?: string;
  financialsTitle: string;
  financialsSubtitle?: string;
  financialBreakdown: ViewPurchaseOrderFinancialLabels;
  costBreakdownHeading: string;
  productCountSingular: string;
  productCountPlural: string;
  savingsPrefix: string;
  leadTitle: string;
  leadSubtitle?: string;
  leadDetails: ViewPurchaseOrderLeadLabels;
  assignedToLabel: string;
  approvedByLabel: string;
  rejectedByLabel: string;
  deliveryContactTitle: string;
  emailLinkTemplate: string;
  callPhoneTemplate: string;
  phoneFlagTemplate: string;
  statusTemplate: string;
  priorityTemplate: string;
  locale: string;
  attachmentsTitle: string;
  attachmentsSubtitle?: string;
  attachmentFallbackName: string;
  downloadAttachment: string;
  notesTitle: string;
  notesSubtitle?: string;
  paymentsTitle: string;
  paymentsSubtitle?: string;
  audit: AuditTrailCardLabels & { locale: string; timeZone: string };
  poNumber: string;
  vendorNumber: string;
  vendorName: string;
  status: string;
  priority: string;
  expectedDelivery: string;
  currency: string;
  paymentTerms: string;
  empty: string;
}

export interface ViewPurchaseOrderIcons {
  details?: OpsIconValue;
  poNumber?: OpsIconValue;
  vendorNumber?: OpsIconValue;
  vendorName?: OpsIconValue;
  expectedDelivery?: OpsIconValue;
  currency?: OpsIconValue;
  paymentTerms?: OpsIconValue;
  termsConditions?: OpsIconValue;
  delivery?: OpsIconValue;
  deliveryContact?: OpsIconValue;
  deliveryEmail?: OpsIconValue;
  deliveryPhone?: OpsIconValue;
  leadEmail?: OpsIconValue;
  leadPhone?: OpsIconValue;
  phoneFlags?: Readonly<Record<string, OpsIconValue>>;
  products?: OpsIconValue;
  shipments?: OpsIconValue;
  financials?: OpsIconValue;
  financialLineIcons?: OrderSummaryLineIcons;
  financialTotalIcon?: OpsIconValue;
  lead?: OpsIconValue;
  attachments?: OpsIconValue;
  notes?: OpsIconValue;
  payments?: OpsIconValue;
  audit?: OpsIconValue;
  leadId?: OpsIconValue;
  jobTitle?: OpsIconValue;
  source?: OpsIconValue;
  company?: OpsIconValue;
  companySize?: OpsIconValue;
  annualRevenue?: OpsIconValue;
  website?: OpsIconValue;
  fax?: OpsIconValue;
  address?: OpsIconValue;
}

export interface ViewPurchaseOrderDetailsProps extends OpsViewFieldsProps {
  data: ViewPurchaseOrderData;
  labels: ViewPurchaseOrderLabels;
  icons?: ViewPurchaseOrderIcons;
  /** Shared ProductGrid configuration used by pickup location details and its inventory modal. */
  productGrid?: ViewPurchaseOrderProductGridOptions;
  /** Shared labels for the reusable fulfillment shipment cards. */
  shipmentLabels: FulfillmentShipmentCardLabels;
  /** Whether the financial OrderSummaryCard renders its own card surface. Defaults to true. */
  financialsCard?: boolean;
  /** Optional insurance service for viewing shipment photos, claims, and claim chat. */
  insuranceService?: InsuranceService;
  /** Applied promo code and discount summary for the purchase order. */
  appliedPromo?: AppliedPromoSummary | null;
}

const statusTone = (status: string): "green" | "amber" | "rose" | "blue" | "neutral" => {
  const norm = status.toLowerCase();
  if (norm.includes("approved") || norm.includes("fulfilled") || norm.includes("received")) return "green";
  if (norm.includes("pending")) return "amber";
  if (norm.includes("reject") || norm.includes("cancel")) return "rose";
  if (norm.includes("process") || norm.includes("partially")) return "blue";
  return "neutral";
};

const priorityTone = (priority: string): "rose" | "amber" | "blue" | "neutral" => {
  const norm = priority.toLowerCase();
  if (norm.includes("urgent")) return "rose";
  if (norm.includes("high")) return "amber";
  if (norm.includes("med")) return "blue";
  return "neutral";
};

function PurchaseOrderFieldLabel({
  label,
  icon,
}: {
  label: string;
  icon?: OpsIconValue;
}): JSX.Element {
  const iconNode = resolveOpsIcon(icon);
  return (
    <span className={styles.fieldLabel}>
      {iconNode != null && <span className={styles.fieldLabelIcon} aria-hidden="true">{iconNode}</span>}
      <span>{label}</span>
    </span>
  );
}

function actorName(actor?: GridAuditActor | string | null): string | undefined {
  if (typeof actor === "string") return actor.includes("@") ? undefined : actor;
  if (!actor) return undefined;
  return actor.name ?? ([actor.firstName, actor.lastName].filter(Boolean).join(" ") || undefined);
}

function actorEmail(actor?: GridAuditActor | string | null): string | undefined {
  if (typeof actor === "string") return actor.includes("@") ? actor : undefined;
  return actor?.email ?? actor?.emailAddress ?? actor?.loginName ?? undefined;
}

function actorContactData(actor?: GridAuditActor | string | null): ContactDetailsCardData {
  if (typeof actor === "string") {
    return actor.includes("@") ? { email: actor } : { name: actor };
  }
  return {
    name: actorName(actor),
    email: actorEmail(actor),
    phone: actor?.phone ?? actor?.phoneNumber ?? actor?.mobile,
    countryCode: actor?.countryCode,
    avatarUrl: actor?.avatarUrl ?? actor?.profilePictureUrl ?? actor?.profilePicture ?? actor?.photoUrl ?? actor?.imageUrl,
  };
}

const phoneCountryHint = (country?: string): string | undefined => {
  const normalized = country?.trim().toLowerCase() ?? "";
  const aliases: Record<string, string> = {
    us: "US",
    usa: "US",
    "united states": "US",
    "united states of america": "US",
    canada: "CA",
    ca: "CA",
    india: "IN",
    in: "IN",
    "united kingdom": "GB",
    uk: "GB",
    gb: "GB",
    australia: "AU",
    au: "AU",
    "new zealand": "NZ",
    nz: "NZ",
  };
  return aliases[normalized] ?? (/^[a-z]{2}$/u.test(normalized) ? normalized.toUpperCase() : undefined);
};

const leadStageTone = (stage: string): "green" | "amber" | "rose" | "blue" | "neutral" => {
  const normalized = stage.toLowerCase();
  if (normalized.includes("qualified") || normalized.includes("won") || normalized.includes("closed")) return "green";
  if (normalized.includes("proposal") || normalized.includes("review")) return "amber";
  if (normalized.includes("lost") || normalized.includes("unqualified")) return "rose";
  if (normalized.includes("new") || normalized.includes("discovery") || normalized.includes("contacted")) return "blue";
  return "neutral";
};

/**
 * Enterprise read-only Purchase Order view matching SimpliShelf-Admin standards
 * with master cards for PO details, destination address, products & items, shipment allocations,
 * financial breakdown, assigned lead, attachments, notes, payments, and audit history.
 */
export function ViewPurchaseOrderDetails({
  data,
  labels: suppliedLabels,
  icons,
  productGrid,
  shipmentLabels: suppliedShipmentLabels,
  financialsCard = true,
  insuranceService,
  appliedPromo: suppliedAppliedPromo,
  detailFields,
  className,
  style,
  testId = "view-purchase-order-details",
}: Readonly<ViewPurchaseOrderDetailsProps>): JSX.Element {
  const labels = suppliedLabels;
  const shipmentLabels = suppliedShipmentLabels;
  const format = (value: unknown): string =>
    value == null || value === "" ? labels.empty : String(value);

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return labels.empty;
    return new Intl.NumberFormat(labels.locale, { style: "currency", currency: data.currency }).format(amount);
  };

  const financialLabels = labels.financialBreakdown;

  const address = data.deliveryAddress;
  const deliveryPhone = address?.phoneOnAddress
    ? formatOpsPhoneDisplay(address.phoneOnAddress, phoneCountryHint(address.country) ?? "")
    : undefined;
  const deliveryPhoneCountryCode = deliveryPhone?.countryCode ?? phoneCountryHint(address?.country);
  const deliveryPhoneFlag = deliveryPhoneCountryCode
    ? resolveOpsIcon(icons?.phoneFlags?.[deliveryPhoneCountryCode])
    : undefined;
  const deliveryPhoneHref = address?.phoneOnAddress?.replace(/[^+\d]/gu, "");
  const summary = data.orderSummary;
  const resolvedPromo: AppliedPromoSummary | null =
    suppliedAppliedPromo ??
    summary?.appliedPromo ??
    (summary?.promoCode && (summary?.promoDiscount ?? 0) > 0
      ? { code: summary.promoCode, discountAmount: Number(summary.promoDiscount) }
      : null);
  const promoDiscount = resolvedPromo && resolvedPromo.discountAmount > 0 ? resolvedPromo.discountAmount : 0;
  const totalSavings = (summary?.totalDiscount ?? 0) + promoDiscount;
  const subtotalBeforeTax = summary?.subtotalBeforeTax;
  const grandTotal = summary?.grandTotal;
  const financialLines: OrderSummaryLine[] = summary ? [
    { id: "products-subtotal", label: financialLabels.productsSubtotal, value: formatCurrency(summary.productsSubtotal), icon: icons?.financialLineIcons?.productsSubtotal },
    ...(summary.totalDiscount != null && summary.totalDiscount > 0
      ? [{ id: "discount", label: financialLabels.totalDiscount, value: `-${formatCurrency(summary.totalDiscount)}`, icon: icons?.financialLineIcons?.totalDiscount, tone: "discount" as const }]
      : []),
    ...(resolvedPromo && promoDiscount > 0
      ? [{
          id: "promo-discount",
          label: `Promo (${resolvedPromo.code})`,
          detail: resolvedPromo.discountLabel || resolvedPromo.title,
          value: `-${formatCurrency(promoDiscount)}`,
          icon: <LocalOfferOutlinedIcon fontSize="small" aria-hidden="true" />,
          tone: "discount" as const,
        }]
      : []),
    { id: "packaging", label: financialLabels.packagingFee, value: formatCurrency(summary.packagingFee), icon: icons?.financialLineIcons?.packagingFee },
    { id: "shipping", label: financialLabels.shipping, value: formatCurrency(summary.totalShipping), icon: icons?.financialLineIcons?.shipping },
    ...(orderInsuranceFee(data as unknown as Record<string, unknown>) > 0
      ? [{ id: "insurance", label: "Insurance", value: formatCurrency(orderInsuranceFee(data as unknown as Record<string, unknown>)), icon: <VerifiedUserOutlinedIcon fontSize="small" aria-hidden="true" /> }]
      : []),
    ...(summary.serviceFee != null
      ? [{ id: "service-fee", label: financialLabels.serviceFee, value: formatCurrency(summary.serviceFee), icon: icons?.financialLineIcons?.serviceFee }]
      : []),
    ...(subtotalBeforeTax != null
      ? [{ id: "subtotal-before-tax", label: financialLabels.subtotalBeforeTax, value: formatCurrency(subtotalBeforeTax), icon: icons?.financialLineIcons?.subtotalBeforeTax, tone: "accent" as const, dividerBefore: true }]
      : []),
    ...(summary.gstAmount != null
      ? [{ id: "tax", label: summary.gstPercentage != null ? financialLabels.taxWithRateTemplate.replace("{rate}", String(summary.gstPercentage)) : financialLabels.tax, value: formatCurrency(summary.gstAmount), icon: icons?.financialLineIcons?.tax }]
      : []),
  ].filter((line) => {
    const amount = line.id === "products-subtotal" ? summary?.productsSubtotal
      : line.id === "packaging" ? summary?.packagingFee
        : line.id === "shipping" ? summary?.totalShipping
          : undefined;
    return amount != null || !["products-subtotal", "packaging", "shipping"].includes(line.id);
  }) : [];
  const lead = data.lead;
  const assignedTo = data.assignedTo ?? data.assignmentAndAudit?.assignedTo;
  const assignmentCreatedBy = data.assignmentAndAudit?.createdBy;
  const assignmentCreatedAt = assignmentCreatedBy && typeof assignmentCreatedBy === "object"
    ? assignmentCreatedBy.createdAt
    : undefined;
  const auditEntries = [
    {
      id: "assigned",
      label: labels.assignedToLabel,
      actor: assignedTo,
      timestamp: data.assignedAt ?? data.assignmentAndAudit?.assignedAt,
    },
    {
      id: "approved",
      label: labels.approvedByLabel,
      actor: data.approvedBy ?? data.approvedByUser,
      timestamp: data.approvedAt ?? data.approvedDate,
    },
    {
      id: "rejected",
      label: labels.rejectedByLabel,
      actor: data.rejectedBy ?? data.rejectedByUser,
      timestamp: data.rejectedAt ?? data.rejectedDate,
    },
  ].filter(({ actor, timestamp }) => actor != null || timestamp != null);
  const mappedProductRows = useMemo<GridValidRowModel[]>(
    () =>
      (data.products ?? []).map((product, index) => ({
        ...product,
        id: product.productId ?? `${product.sku}-${index}`,
        productDetails: (product as { productDetails?: unknown }).productDetails ?? {
          productId: product.productId,
          title: product.title,
          brand: product.brand,
          sku: product.sku,
          images: product.image ? [{ url: product.image, alt: product.title, label: product.title }] : [],
          badges: product.category ? [product.category] : [],
        },
        variants: product.variants ?? [],
      })),
    [data.products],
  );
  const productRows = productGrid?.rows ?? mappedProductRows;
  const resolvedProductGridOptions = useMemo<ViewPurchaseOrderProductGridOptions | undefined>(
    () =>
      productGrid
        ? {
            ...productGrid,
            variantDetails: productGrid.variantDetails
              ? {
                  quantityVisible: true,
                  quantityEditable: false,
                  ...productGrid.variantDetails,
                }
              : undefined,
          }
        : undefined,
    [productGrid],
  );
  const paymentRows = useMemo<GridValidRowModel[]>(
    () =>
      (data.payments ?? []).map((payment) => ({
        ...payment,
        id: payment.paymentId,
        paymentId: payment.paymentId,
        paymentStatus: payment.paymentStatus ?? payment.status,
        orderAmount: payment.orderAmount ?? payment.amount,
        amountPaid: payment.amountPaid ?? payment.amount,
        orderNumber: data.purchaseOrderNumber,
        paymentMetadata: {
          ...(payment.paymentMetadata ?? {}),
          purchaseOrderNumber: data.purchaseOrderNumber,
          paymentId: payment.paymentId,
          paymentDate: payment.paymentDate,
          paymentMethod: payment.paymentMethod,
          referenceNumber: payment.referenceNumber,
          amount: payment.amount,
          currency: payment.currency,
          status: payment.status,
        },
      })),
    [data.payments, data.purchaseOrderNumber],
  );

  return (
    <div
      className={`${styles.root} ${className ?? ""}`.trim()}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />
      {/* Master Card 1: Purchase Order Details */}
      <section className={styles.card} data-testid={`${testId}-details-card`} data-test-id={`${testId}-details-card`}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            {resolveOpsIcon(icons?.details)} {labels.title}
          </OpsText>
          {labels.subtitle && (
            <OpsText kind="secondary" component="p">
              {labels.subtitle}
            </OpsText>
          )}
        </header>

        <dl className={styles.fields}>
          <div className={styles.field}>
            <dt><PurchaseOrderFieldLabel label={labels.poNumber} icon={icons?.poNumber} /></dt>
            <dd style={{ color: "#087d70", fontWeight: 700, fontSize: "1.05rem" }}>
              {format(data.purchaseOrderNumber)}
            </dd>
          </div>
          <div className={styles.field}>
            <dt><PurchaseOrderFieldLabel label={labels.vendorNumber} icon={icons?.vendorNumber} /></dt>
            <dd>{format(data.vendorNumber)}</dd>
          </div>
          <div className={styles.field}>
            <dt><PurchaseOrderFieldLabel label={labels.vendorName} icon={icons?.vendorName} /></dt>
            <dd style={{ fontWeight: 600 }}>{format(data.vendorName)}</dd>
          </div>
          <div className={styles.field}>
            <dt><PurchaseOrderFieldLabel label={labels.expectedDelivery} icon={icons?.expectedDelivery} /></dt>
            <dd>{format(data.expectedDeliveryDate)}</dd>
          </div>
          <div className={styles.field}>
            <dt><PurchaseOrderFieldLabel label={labels.currency} icon={icons?.currency} /></dt>
            <dd>{format(data.currency)}</dd>
          </div>
          <div className={styles.field}>
            <dt><PurchaseOrderFieldLabel label={labels.paymentTerms} icon={icons?.paymentTerms} /></dt>
            <dd>{format(data.paymentTerms)}</dd>
          </div>
        </dl>

        <div className={styles.flags}>
          <GridChip label={labels.statusTemplate.replace("{label}", labels.status).replace("{value}", data.purchaseOrderStatus)} tone={statusTone(data.purchaseOrderStatus)} size="medium" />
          <GridChip label={labels.priorityTemplate.replace("{label}", labels.priority).replace("{value}", data.priority)} tone={priorityTone(data.priority)} size="medium" />
        </div>

      </section>

      {data.termsConditionsHtml && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.termsConditions)} {labels.termsConditionsTitle}
            </OpsText>
            {labels.termsConditionsSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.termsConditionsSubtitle}
              </OpsText>
            )}
          </header>
          <div
            className={styles.richValue}
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(data.termsConditionsHtml, { USE_PROFILES: { html: true } }) }}
          />
        </section>
      )}

      {/* Master Card 2: Delivery Destination */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            {resolveOpsIcon(icons?.delivery)} {labels.deliveryTitle}
          </OpsText>
          {labels.deliverySubtitle && (
            <OpsText kind="secondary" component="p">
              {labels.deliverySubtitle}
            </OpsText>
          )}
        </header>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
            gap: 16,
          }}
        >
          {/* Facility Address Box */}
          <div
            style={{
              padding: 18,
              borderRadius: 12,
              border: "1px solid #dce9df",
              backgroundColor: "#f9fcf9",
            }}
          >
            <div style={{ fontSize: "0.92rem", color: "#2d4a3a", lineHeight: 1.6 }}>
              {address?.streetAddress && <div>{address.streetAddress}</div>}
              {address?.streetAddress2 && <div style={{ color: "#617d6e" }}>{address.streetAddress2}</div>}
              <div>
                {format([address?.city, address?.state, address?.postalCode].filter(Boolean).join(", ") || undefined)}
              </div>
              <div style={{ fontWeight: 600, marginTop: 4 }}>
                {format(address?.country)}
              </div>
            </div>
          </div>

          <ContactDetailsCard
            data={{
              name: address?.nameOnAddress,
              email: address?.emailOnAddress,
              phone: address?.phoneOnAddress,
              countryCode: deliveryPhoneCountryCode,
            }}
            title={labels.deliveryContactTitle}
            icon={resolveOpsIcon(icons?.deliveryContact)}
            subtitle={address?.contactRole}
            icons={{
              email: resolveOpsIcon(icons?.deliveryEmail),
              phone: resolveOpsIcon(icons?.deliveryPhone),
            }}
            emailTitle={address?.emailOnAddress ? labels.emailLinkTemplate.replace("{email}", address.emailOnAddress) : undefined}
            emailAriaLabel={address?.emailOnAddress ? labels.emailLinkTemplate.replace("{email}", address.emailOnAddress) : undefined}
            phoneTitle={deliveryPhone?.display || address?.phoneOnAddress ? labels.callPhoneTemplate.replace("{phone}", deliveryPhone?.display ?? address?.phoneOnAddress ?? "") : undefined}
            phoneHref={deliveryPhoneHref ? `tel:${deliveryPhoneHref}` : undefined}
            phoneDisplay={deliveryPhone?.display}
            phoneFlag={deliveryPhoneFlag}
            phoneFlagLabel={deliveryPhoneCountryCode ? labels.phoneFlagTemplate.replace("{countryCode}", deliveryPhoneCountryCode) : undefined}
            phoneAriaLabel={deliveryPhone?.display || address?.phoneOnAddress ? labels.callPhoneTemplate.replace("{phone}", deliveryPhone?.display ?? address?.phoneOnAddress ?? "") : undefined}
            showAvatar={false}
            showNameIcon={false}
            labels={{ emptyValue: labels.empty }}
            className={styles.receivingContactCard}
            testId={`${testId}-receiving-contact`}
          />
        </div>
      </section>

      {/* Master Card 3: Products & Line Items */}
      {productRows.length > 0 && (
        <section className={`${styles.card} ${styles.gridCard}`}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.products)} {labels.productsTitle}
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
            options={resolvedProductGridOptions}
            toolbarTopPadding={16}
          />
        </section>
      )}

      {/* Master Card 4: Shipment Allocations */}
      {data.shipments && data.shipments.length > 0 && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.shipments)} {labels.shipmentsTitle}
            </OpsText>
            {labels.shipmentsSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.shipmentsSubtitle}
              </OpsText>
            )}
          </header>

          <FulfillmentShipmentCard
            shipments={data.shipments}
            selectedCouriers={data.shipments.map((shipment) => shipment.selectedCourier)}
            onSelectCourier={() => undefined}
            currency={data.currency}
            labels={shipmentLabels}
            readOnly
            selectedCourierOnly
            defaultExpanded={false}
          />
        </section>
      )}

      {/* Master Card 4b: Insurance & Claims */}
      {orderInsuranceFee(data as unknown as Record<string, unknown>) > 0 && (
        <OrderInsuranceSection
          shipments={insuranceShipments(data as unknown as Record<string, unknown>)}
          insuranceFee={orderInsuranceFee(data as unknown as Record<string, unknown>)}
          currency={data.currency ?? "USD"}
          insuranceService={insuranceService}
          testId={`${testId}-insurance`}
        />
      )}

      {/* Master Card 5: Financial Breakdown & Summary */}
      {summary && (
        <OrderSummaryCard
          card={financialsCard}
          title={labels.financialsTitle}
          icon={resolveOpsIcon(icons?.financials)}
          description={labels.financialsSubtitle}
          ariaLabel={labels.financialsTitle}
          itemCount={data.products?.length}
          labels={{
            costBreakdownHeading: labels.costBreakdownHeading,
            productCountSingular: labels.productCountSingular,
            productCountPlural: labels.productCountPlural,
            savingsPrefix: labels.savingsPrefix,
          }}
          lines={financialLines}
          totalLabel={financialLabels.grandTotal}
          totalIcon={icons?.financialTotalIcon}
          total={formatCurrency(grandTotal)}
          savings={totalSavings > 0 ? formatCurrency(totalSavings) : undefined}
          totalDetail={summary.pendingAmount != null && summary.pendingAmount > 0
            ? financialLabels.pendingPaymentTemplate.replace("{amount}", formatCurrency(summary.pendingAmount))
            : undefined}
          testId={`${testId}-financials-card`}
        />
      )}

      {/* Master Card 6: Assigned Lead & Contact */}
      {lead && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.lead)} {labels.leadTitle}
            </OpsText>
            {labels.leadSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.leadSubtitle}
              </OpsText>
            )}
          </header>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14, padding: 14, borderRadius: 10, border: "1px solid #e0ebe2", backgroundColor: "#f8fbf8" }}>
            <div style={{ minWidth: 0, display: "grid", gap: 6 }}>
              <OpsText kind="inherit" component="span" sx={{ color: "#26372d", fontSize: "0.92rem", fontWeight: 700, lineHeight: 1.3 }}>
                {format(lead.name ?? ([lead.firstName, lead.lastName].filter(Boolean).join(" ") || undefined))}
              </OpsText>
              {lead.email && (
                <a href={`mailto:${lead.email}`} aria-label={labels.emailLinkTemplate.replace("{email}", lead.email)} title={labels.emailLinkTemplate.replace("{email}", lead.email)} style={{ color: "#087d70", textDecoration: "none", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 7 }}>
                  {icons?.leadEmail != null && resolveOpsIcon(icons.leadEmail)}
                  {lead.email}
                </a>
              )}
              {lead.phone && (() => {
                const phone = formatOpsPhoneDisplay(lead.phone, phoneCountryHint(lead.address?.country) ?? "");
                const countryCode = phone.countryCode ?? phoneCountryHint(lead.address?.country);
                const phoneFlag = countryCode ? resolveOpsIcon(icons?.phoneFlags?.[countryCode]) : undefined;
                return (
                  <a href={`tel:${lead.phone.replace(/[^+\d]/gu, "")}`} aria-label={labels.callPhoneTemplate.replace("{phone}", phone.display)} title={labels.callPhoneTemplate.replace("{phone}", phone.display)} style={{ color: "#087d70", textDecoration: "none", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 7 }}>
                    {icons?.leadPhone != null && resolveOpsIcon(icons.leadPhone)}
                    {phoneFlag != null && countryCode && <span role="img" aria-label={labels.phoneFlagTemplate.replace("{countryCode}", countryCode)}>{phoneFlag}</span>}
                    {phone.display}
                  </a>
                );
              })()}
              {(lead.role || lead.title) && (
                <OpsText kind="secondary" component="p" sx={{ margin: "6px 0 0" }}>
                  {lead.role ?? lead.title}
                </OpsText>
              )}
            </div>
            {lead.stage && (
              <div style={{ display: "grid", justifyItems: "start", gap: 5 }}>
                <OpsText kind="overline" component="span" sx={{ color: "#6a7e71" }}>
                  {labels.leadDetails.stage}
                </OpsText>
                <GridChip label={lead.stage} tone={leadStageTone(lead.stage)} size="medium" />
              </div>
            )}
          </div>

          {(() => {
            const leadLabels = labels.leadDetails;
            const leadAddress = lead.address;
            const addressText = leadAddress
              ? [leadAddress.streetAddress, leadAddress.streetAddress2,
                  [leadAddress.city, leadAddress.state, leadAddress.postalCode].filter(Boolean).join(", "),
                  leadAddress.country]
                .filter(Boolean)
                .join(" · ")
              : "";
            const leadFacts: Array<{ id: "leadId" | "jobTitle" | "source" | "company" | "companySize" | "annualRevenue" | "website" | "fax" | "address"; label: string; value: unknown }> = [
              { id: "leadId", label: leadLabels.leadId, value: lead.leadId },
              { id: "jobTitle", label: leadLabels.jobTitle, value: lead.title },
              { id: "source", label: leadLabels.source, value: lead.source },
              { id: "company", label: leadLabels.company, value: lead.company },
              { id: "companySize", label: leadLabels.companySize, value: typeof lead.companySize === "number" ? leadLabels.employeeCountTemplate.replace("{count}", lead.companySize.toLocaleString(labels.locale)) : lead.companySize },
              { id: "annualRevenue", label: leadLabels.annualRevenue, value: lead.annualRevenue },
              { id: "website", label: leadLabels.website, value: lead.website },
              { id: "fax", label: leadLabels.fax, value: lead.fax },
              { id: "address", label: leadLabels.address, value: addressText },
            ];
            const visibleLeadFacts = leadFacts.filter(({ value }) => value != null && value !== "");

            return (
              <>
                {visibleLeadFacts.length > 0 && (
                  <dl className={styles.fields} style={{ marginTop: 18 }}>
                    {visibleLeadFacts.map(({ id, label, value }) => (
                      <div className={styles.field} key={id}>
                        <dt><PurchaseOrderFieldLabel label={label} icon={icons?.[id]} /></dt>
                        <dd>{format(value)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {lead.assignedAgent && (
                  <ContactDetailsCard
                    title={leadLabels.assignedAgent}
                    data={actorContactData(lead.assignedAgent)}
                    showAddress={false}
                    icons={{
                      email: resolveOpsIcon(icons?.leadEmail),
                      phone: resolveOpsIcon(icons?.leadPhone),
                    }}
                    labels={{ emptyValue: leadLabels.empty, phone: "" }}
                    className={styles.assignedAgentCard}
                    cardTone="green"
                    testId={`${testId}-assigned-agent`}
                  />
                )}
                {lead.labels && lead.labels.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 7, marginTop: 16 }}>
                    <OpsText kind="overline" component="span" sx={{ color: "#6a7e71" }}>{leadLabels.labels}</OpsText>
                    {lead.labels.map((item, index) => {
                      const label = typeof item === "string" ? item : item.label;
                      const color = typeof item === "string" ? undefined : item.color;
                      return <GridChip key={`${label}-${index}`} label={label} tone={color ? undefined : "teal"} size="small" style={color ? { backgroundColor: `${color}15`, color, borderColor: color } : undefined} />;
                    })}
                  </div>
                )}
                {lead.notes && (
                  <div style={{ marginTop: 16 }}>
                    <OpsText kind="overline" component="h4" sx={{ margin: "0 0 8px", color: "#6a7e71" }}>{leadLabels.notes}</OpsText>
                    <div className={styles.notesCard}>
                      <p className={styles.notes} style={{ margin: 0 }}>{lead.notes}</p>
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </section>
      )}

      {/* Master Card 7: Attachments */}
      {data.attachments && data.attachments.length > 0 && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.attachments)} {labels.attachmentsTitle}
            </OpsText>
            {labels.attachmentsSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.attachmentsSubtitle}
              </OpsText>
            )}
          </header>

          <AttachmentCards
            attachments={data.attachments}
            labels={{
              fallbackName: labels.attachmentFallbackName,
              download: labels.downloadAttachment,
            }}
          />
        </section>
      )}

      {/* Master Card 8: Internal Notes */}
      {data.notes && (
        <section className={styles.card} data-testid={`${testId}-internal-notes`} data-test-id={`${testId}-internal-notes`}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.notes)} {labels.notesTitle}
            </OpsText>
            {labels.notesSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.notesSubtitle}
              </OpsText>
            )}
          </header>
          <div className={styles.notesCard} data-testid={`${testId}-internal-notes-content`} data-test-id={`${testId}-internal-notes-content`}>
            <p className={styles.notes} data-testid={`${testId}-internal-notes-value`} data-test-id={`${testId}-internal-notes-value`}>{data.notes}</p>
          </div>
        </section>
      )}

      {/* Master Card 9: Payment History */}
      {data.payments && data.payments.length > 0 && (
        <section className={styles.card} data-testid={`${testId}-payment-history`} data-test-id={`${testId}-payment-history`}>
          <header className={`${styles.header} ${styles.paymentHistoryHeader}`}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.payments)} {labels.paymentsTitle}
            </OpsText>
            {labels.paymentsSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.paymentsSubtitle}
              </OpsText>
            )}
          </header>
          <div className={styles.paymentHistoryGrid}>
            <PaymentGrid
              dataTestId={`${testId}-payment-history-grid`}
              gridKey={`${testId}-payment-history-grid`}
              rows={paymentRows}
              checkboxSelection={false}
              hideViews
              defaultViewsOpen={false}
              includeDeleted={false}
              hideIncludeDeleted
              embedded
              embeddedFrame={false}
              height={640}
              minHeight={640}
              columnHeaderHeight={72}
              workspacePadding="none"
            />
          </div>
        </section>
      )}

      {/* Master Card 10: Record Activity / Audit Trail */}
      <AuditTrailCard
        createdBy={data.createdBy ?? data.assignmentAndAudit?.createdBy}
        createdAt={data.createdAt ?? data.assignmentAndAudit?.createdAt ?? assignmentCreatedAt}
        modifiedBy={data.modifiedBy}
        modifiedAt={data.modifiedAt}
        additionalEntries={auditEntries}
        labels={labels.audit}
        icon={resolveOpsIcon(icons?.audit)}
        testId={`${testId}-audit`}
      />
    </div>
  );
}

export { ViewPurchaseOrderDetails as ViewPurchaseOrder };
