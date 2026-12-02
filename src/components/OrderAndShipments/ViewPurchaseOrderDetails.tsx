import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import DOMPurify from "dompurify";
import type { GridValidRowModel } from "@mui/x-data-grid";
import type { OpsBaseComponentProps } from "../../models";
import { GridChip } from "../Grid/GridChip";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { GridUserDetailsCell } from "../Grid/GridUserDetailsCell";
import {
  PickupLocationInventoryGrid,
  type PickupLocationInventoryProductGridOptions,
} from "../FulfillmentCenters/PickupLocationInventoryGrid";
import {
  DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS,
  FulfillmentShipmentCard,
  type FulfillmentShipmentCardLabels,
} from "./FulfillmentShipmentCard";
import type { FulfillmentCourier, FulfillmentShipment } from "./utils/FulfillmentTypes";
import { AttachmentCards } from "../Grid/AttachmentCard";
import type { ProductGridTerms } from "../Products/ProductGrid";
import type { ProductVariantGridInfo } from "../Products/ProductVariantGridDetails";
import { DEFAULT_AUDIT_TRAIL_LABELS } from "../Tables/defaultGridLabels";
import { OpsText } from "../Primitives/typography";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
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
  variants?: ProductVariantGridInfo[];
}

export interface ViewPurchaseOrderShipment extends FulfillmentShipment {
  shipmentId?: number | string;
  trackingNumber?: string;
  status?: string;
  selectedCourier?: FulfillmentCourier;
}

export interface ViewPurchaseOrderPayment {
  paymentId?: number | string;
  paymentDate: string;
  paymentMethod: string;
  referenceNumber?: string;
  amount: number;
  currency?: string;
  status: string;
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
  packagingFee?: number;
  totalShipping?: number;
  serviceFee?: number;
  gstAmount?: number;
  gstPercentage?: number;
  grandTotal?: number;
  pendingAmount?: number;
  currency?: string;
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
  purchaseOrderNumber?: string;
  vendorNumber: string;
  vendorName?: string;
  purchaseOrderStatus: string;
  priority: string;
  currency?: string;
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
  termsConditionsTitle?: string;
  termsConditionsSubtitle?: string;
  deliveryTitle: string;
  deliverySubtitle?: string;
  productsTitle: string;
  productsSubtitle?: string;
  shipmentsTitle: string;
  shipmentsSubtitle?: string;
  financialsTitle: string;
  financialsSubtitle?: string;
  leadTitle: string;
  leadSubtitle?: string;
  leadDetails?: Partial<ViewPurchaseOrderLeadLabels>;
  assignedToLabel?: string;
  approvedByLabel?: string;
  rejectedByLabel?: string;
  attachmentsTitle: string;
  attachmentsSubtitle?: string;
  attachmentFallbackName?: string;
  downloadAttachment?: string;
  notesTitle: string;
  notesSubtitle?: string;
  paymentsTitle?: string;
  paymentsSubtitle?: string;
  audit: AuditTrailCardLabels;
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
  termsConditions?: OpsIconValue;
  delivery?: OpsIconValue;
  products?: OpsIconValue;
  shipments?: OpsIconValue;
  financials?: OpsIconValue;
  lead?: OpsIconValue;
  attachments?: OpsIconValue;
  notes?: OpsIconValue;
  payments?: OpsIconValue;
  audit?: OpsIconValue;
}

export const DEFAULT_VIEW_PURCHASE_ORDER_LABELS: ViewPurchaseOrderLabels = {
  title: "Purchase order details",
  subtitle: "Vendor reference, fulfillment priority, expected delivery, and terms.",
  termsConditionsTitle: "Terms & conditions",
  termsConditionsSubtitle: "Contractual terms attached to this purchase order.",
  deliveryTitle: "Delivery destination",
  deliverySubtitle: "Receiving location and on-site facility contact.",
  productsTitle: "Products & line items",
  productsSubtitle: "Requested SKUs, quantities, and unit pricing.",
  shipmentsTitle: "Shipment allocations",
  shipmentsSubtitle: "Fulfillment boxes, hubs, and selected carrier rates.",
  financialsTitle: "Financial breakdown",
  financialsSubtitle: "Subtotals, packaging, freight, taxes, and balance due.",
  leadTitle: "Lead & procurement owner",
  leadSubtitle: "Account lead and sourcing company details.",
  assignedToLabel: "Assigned to",
  approvedByLabel: "Approved by",
  rejectedByLabel: "Rejected by",
  attachmentsTitle: "Attachments",
  attachmentsSubtitle: "Invoices, packing slips, and vendor documents.",
  attachmentFallbackName: "Attachment",
  downloadAttachment: "Download",
  notesTitle: "Internal notes",
  notesSubtitle: "Operational context for procurement and warehouse teams.",
  paymentsTitle: "Payment history",
  paymentsSubtitle: "Recorded disbursements and payment settlement statuses.",
  audit: DEFAULT_AUDIT_TRAIL_LABELS,
  poNumber: "PO number",
  vendorNumber: "Vendor number",
  vendorName: "Vendor name",
  status: "Status",
  priority: "Priority",
  expectedDelivery: "Expected delivery",
  currency: "Currency",
  paymentTerms: "Payment terms",
  empty: "—",
};

export interface ViewPurchaseOrderDetailsProps extends OpsBaseComponentProps {
  data: ViewPurchaseOrderData;
  labels?: Partial<ViewPurchaseOrderLabels>;
  icons?: ViewPurchaseOrderIcons;
  /** Shared ProductGrid configuration used by pickup location details and its inventory modal. */
  productGrid?: ViewPurchaseOrderProductGridOptions;
  /** Shared labels for the reusable fulfillment shipment cards. */
  shipmentLabels?: Partial<FulfillmentShipmentCardLabels>;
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
  className,
  style,
  testId = "view-purchase-order-details",
}: Readonly<ViewPurchaseOrderDetailsProps>): JSX.Element {
  const labels: ViewPurchaseOrderLabels = {
    ...DEFAULT_VIEW_PURCHASE_ORDER_LABELS,
    ...suppliedLabels,
    audit: { ...DEFAULT_VIEW_PURCHASE_ORDER_LABELS.audit, ...suppliedLabels?.audit },
  };
  const shipmentLabels: FulfillmentShipmentCardLabels = {
    ...DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS,
    ...suppliedShipmentLabels,
    courierLabels: {
      ...DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS.courierLabels,
      ...suppliedShipmentLabels?.courierLabels,
      metadata: {
        ...DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS.courierLabels.metadata,
        ...suppliedShipmentLabels?.courierLabels?.metadata,
      },
    },
  };
  const format = (value: unknown): string =>
    value == null || value === "" ? labels.empty : String(value);

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return "—";
    const cur = data.currency ?? data.orderSummary?.currency ?? "USD";
    return new Intl.NumberFormat("en-US", { style: "currency", currency: cur }).format(amount);
  };

  const address = data.deliveryAddress;
  const summary = data.orderSummary;
  const lead = data.lead;
  const assignedTo = data.assignedTo ?? data.assignmentAndAudit?.assignedTo ?? lead;
  const assignmentCreatedBy = data.assignmentAndAudit?.createdBy;
  const assignmentCreatedAt = assignmentCreatedBy && typeof assignmentCreatedBy === "object"
    ? assignmentCreatedBy.createdAt
    : undefined;
  const auditEntries = [
    {
      id: "assigned",
      label: labels.assignedToLabel ?? "Assigned to",
      actor: assignedTo,
      timestamp: data.assignedAt ?? data.assignmentAndAudit?.assignedAt,
    },
    {
      id: "approved",
      label: labels.approvedByLabel ?? "Approved by",
      actor: data.approvedBy ?? data.approvedByUser,
      timestamp: data.approvedAt ?? data.approvedDate,
    },
    {
      id: "rejected",
      label: labels.rejectedByLabel ?? "Rejected by",
      actor: data.rejectedBy ?? data.rejectedByUser,
      timestamp: data.rejectedAt ?? data.rejectedDate,
    },
  ].filter(({ actor, timestamp }) => actor != null || timestamp != null);
  const mappedProductRows: GridValidRowModel[] = (data.products ?? []).map((product, index) => ({
    ...product,
    id: product.productId ?? `${product.sku}-${index}`,
    productDetails: {
      title: product.title,
      images: product.image ? [{ url: product.image, alt: product.title, label: product.title }] : [],
      badges: product.category ? [product.category] : [],
    },
    variants: product.variants ?? (product.variant ? [{
      productVariantId: product.productId ?? index + 1,
      productId: product.productId,
      sizeLabel: product.variant,
      sku: product.sku,
      price: product.unitPrice,
      currency: data.currency ?? summary?.currency ?? "USD",
      images: product.image ? { main: product.image } : undefined,
    }] : []),
  }));
  const productRows = productGrid?.rows ?? mappedProductRows;

  return (
    <div
      className={`${styles.root} ${className ?? ""}`.trim()}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      {/* Master Card 1: Purchase Order Details */}
      <section className={styles.card} data-testid={`${testId}-details-card`} data-test-id={`${testId}-details-card`}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            {resolveOpsIcon(icons?.details, <AssignmentOutlinedIcon />)} {labels.title}
          </OpsText>
          {labels.subtitle && (
            <OpsText kind="secondary" component="p">
              {labels.subtitle}
            </OpsText>
          )}
        </header>

        <dl className={styles.fields}>
          <div className={styles.field}>
            <dt>{labels.poNumber}</dt>
            <dd style={{ color: "#087d70", fontWeight: 700, fontSize: "1.05rem" }}>
              {format(data.purchaseOrderNumber ?? (data.purchaseOrderId ? `PO-${data.purchaseOrderId}` : undefined))}
            </dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.vendorNumber}</dt>
            <dd>{format(data.vendorNumber)}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.vendorName}</dt>
            <dd style={{ fontWeight: 600 }}>{format(data.vendorName ?? "Global Procurement Vendor")}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.expectedDelivery}</dt>
            <dd>{data.expectedDeliveryDate ? String(data.expectedDeliveryDate) : labels.empty}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.currency}</dt>
            <dd>{format(data.currency ?? summary?.currency ?? "USD")}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.paymentTerms}</dt>
            <dd>{format(data.paymentTerms ?? "Net 30 Days")}</dd>
          </div>
        </dl>

        <div className={styles.flags}>
          <GridChip label={data.purchaseOrderStatus} tone={statusTone(data.purchaseOrderStatus)} size="medium" />
          <GridChip label={`${data.priority} Priority`} tone={priorityTone(data.priority)} size="medium" />
        </div>

      </section>

      {data.termsConditionsHtml && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.termsConditions, <NotesOutlinedIcon />)} {labels.termsConditionsTitle ?? "Terms & Conditions"}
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
            {resolveOpsIcon(icons?.delivery, <PlaceOutlinedIcon />)} {labels.deliveryTitle}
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
              {address?.nameOnAddress && (
                <div style={{ fontWeight: 600, color: "#1e293b", marginBottom: 2 }}>
                  {address.nameOnAddress}
                </div>
              )}
              {address?.streetAddress && <div>{address.streetAddress}</div>}
              {address?.streetAddress2 && <div style={{ color: "#617d6e" }}>{address.streetAddress2}</div>}
              <div>
                {[address?.city, address?.state, address?.postalCode].filter(Boolean).join(", ")}
              </div>
              <div style={{ fontWeight: 600, marginTop: 4 }}>
                {address?.country ?? "United States"}
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div
            style={{
              padding: 18,
              borderRadius: 12,
              border: "1px solid #e0ebe2",
              backgroundColor: "#fff",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#546e5f", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Receiving Bay Contact
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  backgroundColor: "#e8f5ec",
                  color: "#087d70",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                }}
              >
                <PersonOutlineOutlinedIcon fontSize="small" />
              </div>
              <div>
                <div style={{ fontSize: "0.92rem", fontWeight: 700, color: "#243b31" }}>
                  {format(address?.nameOnAddress ?? "Warehouse Receiving Dock")}
                </div>
                <div style={{ fontSize: "0.82rem", color: "#6a7e71" }}>
                  Inbound Freight Supervisor
                </div>
              </div>
            </div>

            {address?.emailOnAddress && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.88rem", color: "#087d70" }}>
                <EmailOutlinedIcon fontSize="small" style={{ color: "#087d70" }} />
                <a
                  href={`mailto:${address.emailOnAddress}`}
                  style={{ color: "#087d70", textDecoration: "none", fontWeight: 600 }}
                >
                  {address.emailOnAddress}
                </a>
              </div>
            )}

            {address?.phoneOnAddress && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.88rem", color: "#475569" }}>
                <PhoneOutlinedIcon fontSize="small" style={{ color: "#64748b" }} />
                <span>{address.phoneOnAddress}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Master Card 3: Products & Line Items */}
      {productRows.length > 0 && (
        <section className={`${styles.card} ${styles.gridCard}`}>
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
          />
        </section>
      )}

      {/* Master Card 4: Shipment Allocations */}
      {data.shipments && data.shipments.length > 0 && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.shipments, <LocalShippingOutlinedIcon />)} {labels.shipmentsTitle}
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
            currency={data.currency ?? summary?.currency ?? "USD"}
            labels={shipmentLabels}
            readOnly
            selectedCourierOnly
            defaultExpanded={false}
          />
        </section>
      )}

      {/* Master Card 5: Financial Breakdown & Summary */}
      {summary && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.financials, <ReceiptLongOutlinedIcon />)} {labels.financialsTitle}
            </OpsText>
            {labels.financialsSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.financialsSubtitle}
              </OpsText>
            )}
          </header>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
              gap: 16,
              marginBottom: 16,
            }}
          >
            <div style={{ padding: 14, borderRadius: 10, border: "1px solid #e0ebe2", backgroundColor: "#f8fbf8" }}>
              <div style={{ fontSize: "0.82rem", color: "#6a7e71", fontWeight: 600 }}>Products Subtotal</div>
              <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#1e293b", marginTop: 4 }}>
                {formatCurrency(summary.productsSubtotal)}
              </div>
            </div>
            {summary.totalDiscount !== undefined && summary.totalDiscount > 0 && (
              <div style={{ padding: 14, borderRadius: 10, border: "1px solid #fed7aa", backgroundColor: "#fffbeb" }}>
                <div style={{ fontSize: "0.82rem", color: "#b45309", fontWeight: 600 }}>Total Discount</div>
                <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#b45309", marginTop: 4 }}>
                  -{formatCurrency(summary.totalDiscount)}
                </div>
              </div>
            )}
            <div style={{ padding: 14, borderRadius: 10, border: "1px solid #e0ebe2", backgroundColor: "#f8fbf8" }}>
              <div style={{ fontSize: "0.82rem", color: "#6a7e71", fontWeight: 600 }}>Shipping & Packaging</div>
              <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#1e293b", marginTop: 4 }}>
                {formatCurrency((summary.totalShipping ?? 0) + (summary.packagingFee ?? 0))}
              </div>
            </div>
            <div style={{ padding: 14, borderRadius: 10, border: "1px solid #bbf7d0", backgroundColor: "#f0fdf4" }}>
              <div style={{ fontSize: "0.82rem", color: "#15803d", fontWeight: 600 }}>Grand Total</div>
              <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#087d70", marginTop: 4 }}>
                {formatCurrency(summary.grandTotal)}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Master Card 6: Assigned Lead & Contact */}
      {lead && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.lead, <PersonOutlineOutlinedIcon />)} {labels.leadTitle}
            </OpsText>
            {labels.leadSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.leadSubtitle}
              </OpsText>
            )}
          </header>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14, padding: 14, borderRadius: 10, border: "1px solid #e0ebe2", backgroundColor: "#f8fbf8" }}>
            <div style={{ minWidth: 0 }}>
              <GridUserDetailsCell
                value={lead}
                showAvatar
                showPhone
                showAddress={false}
                testId="purchase-order-lead-contact"
              />
              {(lead.role || lead.title) && (
                <OpsText kind="secondary" component="p" sx={{ margin: "6px 0 0 48px" }}>
                  {lead.role ?? lead.title}
                </OpsText>
              )}
            </div>
            {lead.stage && (
              <div style={{ display: "grid", justifyItems: "start", gap: 5 }}>
                <OpsText kind="overline" component="span" sx={{ color: "#6a7e71" }}>
                  {labels.leadDetails?.stage ?? "Stage"}
                </OpsText>
                <GridChip label={lead.stage} tone={leadStageTone(lead.stage)} size="medium" />
              </div>
            )}
          </div>

          {(() => {
            const leadLabels = {
              leadId: labels.leadDetails?.leadId ?? "Lead ID",
              jobTitle: labels.leadDetails?.jobTitle ?? "Job title",
              stage: labels.leadDetails?.stage ?? "Stage",
              source: labels.leadDetails?.source ?? "Source",
              company: labels.leadDetails?.company ?? "Company",
              companySize: labels.leadDetails?.companySize ?? "Company size",
              annualRevenue: labels.leadDetails?.annualRevenue ?? "Annual revenue",
              website: labels.leadDetails?.website ?? "Website",
              fax: labels.leadDetails?.fax ?? "Fax",
              address: labels.leadDetails?.address ?? "Business address",
              assignedAgent: labels.leadDetails?.assignedAgent ?? "Assigned agent",
              notes: labels.leadDetails?.notes ?? "Lead notes",
              labels: labels.leadDetails?.labels ?? "Lead labels",
              empty: labels.leadDetails?.empty ?? labels.empty,
            };
            const leadAddress = lead.address;
            const addressText = leadAddress
              ? [leadAddress.streetAddress, leadAddress.streetAddress2,
                  [leadAddress.city, leadAddress.state, leadAddress.postalCode].filter(Boolean).join(", "),
                  leadAddress.country]
                .filter(Boolean)
                .join(" · ")
              : "";
            const revenue = typeof lead.annualRevenue === "number"
              ? `$${lead.annualRevenue.toLocaleString("en-US")}`
              : lead.annualRevenue;
            const leadFacts: Array<[string, unknown]> = [
              [leadLabels.leadId, lead.leadId],
              [leadLabels.jobTitle, lead.title],
              [leadLabels.source, lead.source],
              [leadLabels.company, lead.company],
              [leadLabels.companySize, typeof lead.companySize === "number" ? `${lead.companySize.toLocaleString("en-US")} employees` : lead.companySize],
              [leadLabels.annualRevenue, revenue],
              [leadLabels.website, lead.website],
              [leadLabels.fax, lead.fax],
              [leadLabels.address, addressText],
            ];
            const visibleLeadFacts = leadFacts.filter(([, value]) => value != null && value !== "");

            return (
              <>
                {visibleLeadFacts.length > 0 && (
                  <dl className={styles.fields} style={{ marginTop: 18 }}>
                    {visibleLeadFacts.map(([label, value]) => (
                      <div className={styles.field} key={label}>
                        <dt>{label}</dt>
                        <dd>{format(value)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {lead.assignedAgent && (
                  <div style={{ marginTop: 16 }}>
                    <OpsText kind="overline" component="h4" sx={{ margin: "0 0 8px", color: "#6a7e71" }}>{leadLabels.assignedAgent}</OpsText>
                    <GridUserDetailsCell
                      value={lead.assignedAgent}
                      showAvatar
                      showPhone={false}
                      showAddress={false}
                      testId="purchase-order-lead-assigned-agent"
                    />
                  </div>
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
                    <OpsText kind="overline" component="h4" sx={{ margin: "0 0 6px", color: "#6a7e71" }}>{leadLabels.notes}</OpsText>
                    <p className={styles.notes} style={{ margin: 0 }}>{lead.notes}</p>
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
              {resolveOpsIcon(icons?.attachments, <AttachFileOutlinedIcon />)} {labels.attachmentsTitle}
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
          <div className={styles.note}>
            <p className={styles.notes}>{data.notes}</p>
          </div>
        </section>
      )}

      {/* Master Card 9: Payment History */}
      {data.payments && data.payments.length > 0 && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.payments, <AccountBalanceWalletOutlinedIcon />)} {labels.paymentsTitle ?? "Payment history"}
            </OpsText>
            {labels.paymentsSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.paymentsSubtitle}
              </OpsText>
            )}
          </header>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontSize: "0.88rem" }}>
              <thead>
                <tr style={{ backgroundColor: "#f4f8f5", color: "#475569", textAlign: "left" }}>
                  <th style={{ padding: "10px 14px", borderBottom: "1px solid #dce9df", borderRadius: "8px 0 0 8px" }}>Date</th>
                  <th style={{ padding: "10px 14px", borderBottom: "1px solid #dce9df" }}>Method</th>
                  <th style={{ padding: "10px 14px", borderBottom: "1px solid #dce9df" }}>Reference</th>
                  <th style={{ padding: "10px 14px", borderBottom: "1px solid #dce9df", textAlign: "right" }}>Amount</th>
                  <th style={{ padding: "10px 14px", borderBottom: "1px solid #dce9df", borderRadius: "0 8px 8px 0", textAlign: "center" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.payments.map((pmt, idx) => (
                  <tr key={`${pmt.paymentDate}-${idx}`} style={{ borderBottom: "1px solid #eef3ef", backgroundColor: idx % 2 === 0 ? "#fff" : "#fafcfa" }}>
                    <td style={{ padding: "12px 14px", color: "#475569" }}>{pmt.paymentDate}</td>
                    <td style={{ padding: "12px 14px", fontWeight: 600, color: "#1e293b" }}>{pmt.paymentMethod}</td>
                    <td style={{ padding: "12px 14px", fontFamily: "monospace", color: "#64748b" }}>{pmt.referenceNumber ?? "—"}</td>
                    <td style={{ padding: "12px 14px", textAlign: "right", fontWeight: 700, color: "#087d70" }}>{formatCurrency(pmt.amount)}</td>
                    <td style={{ padding: "12px 14px", textAlign: "center" }}>
                      <GridChip label={pmt.status} tone={pmt.status.toLowerCase().includes("completed") ? "green" : "blue"} size="small" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
