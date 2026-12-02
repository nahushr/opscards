import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import type { OpsBaseComponentProps } from "../../models";
import { GridChip } from "../Grid/GridChip";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { DEFAULT_AUDIT_TRAIL_LABELS } from "../Tables/defaultGridLabels";
import { OpsText } from "../Primitives/typography";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import styles from "../../styles/viewProductDetails.module.scss";

export interface ViewOrderItem {
  sku: string;
  title: string;
  brand?: string;
  variant?: string;
  quantity: number;
  unitPrice: number;
  lineTotal?: number;
  image?: string;
}

export interface ViewOrderShipment {
  fulfillmentLocationName?: string;
  packageName?: string;
  courierName?: string;
  serviceName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  status?: string;
  estimatedDeliveryDate?: string;
}

export interface ViewOrderShippingAddress {
  nameOnAddress?: string;
  streetAddress?: string;
  streetAddress2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface ViewOrderPaymentMethod {
  brand?: string;
  last4?: string;
  cardholderName?: string;
  status?: string;
  transactionId?: string;
}

export interface ViewOrderData {
  storefrontOrderId: number | string;
  clientId?: number;
  clientName?: string;
  webTemplateId?: number;
  webTemplateName?: string;
  orderStatus: string;
  currency?: string;
  productsSubtotal?: number;
  totalDiscount?: number;
  packagingFee?: number;
  totalShipping?: number;
  salesTax?: number;
  grandTotal: number;
  customerFirstName?: string;
  customerLastName?: string;
  customerName?: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress?: ViewOrderShippingAddress;
  lines?: readonly ViewOrderItem[];
  shipments?: readonly ViewOrderShipment[];
  paymentMethod?: ViewOrderPaymentMethod;
  notes?: string;
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
}

export interface ViewOrderLabels {
  title: string;
  subtitle?: string;
  customerTitle: string;
  customerSubtitle?: string;
  itemsTitle: string;
  itemsSubtitle?: string;
  shipmentsTitle: string;
  shipmentsSubtitle?: string;
  financialsTitle: string;
  financialsSubtitle?: string;
  notesTitle?: string;
  notesSubtitle?: string;
  audit: AuditTrailCardLabels;
  orderId: string;
  client: string;
  storefront: string;
  status: string;
  currency: string;
  placedAt: string;
  empty: string;
}

export interface ViewOrderDetailsIcons {
  details?: OpsIconValue;
  customer?: OpsIconValue;
  items?: OpsIconValue;
  shipments?: OpsIconValue;
  financials?: OpsIconValue;
  notes?: OpsIconValue;
  audit?: OpsIconValue;
}

export const DEFAULT_VIEW_ORDER_LABELS: ViewOrderLabels = {
  title: "Order details",
  subtitle: "Storefront order status, channel context, and customer placement summary.",
  customerTitle: "Customer & shipping address",
  customerSubtitle: "Recipient contact info and destination address.",
  itemsTitle: "Order items",
  itemsSubtitle: "SKUs, variants, quantities, and unit pricing.",
  shipmentsTitle: "Shipments",
  shipmentsSubtitle: "Fulfillment hubs, carrier services, and tracking details.",
  financialsTitle: "Financial summary",
  financialsSubtitle: "Subtotals, shipping, taxes, and payment settlement.",
  notesTitle: "Order notes",
  notesSubtitle: "Customer instructions and internal handling notes.",
  audit: DEFAULT_AUDIT_TRAIL_LABELS,
  orderId: "Order ID",
  client: "Client",
  storefront: "Storefront",
  status: "Status",
  currency: "Currency",
  placedAt: "Placed at",
  empty: "—",
};

export interface ViewOrderDetailsProps extends OpsBaseComponentProps {
  data: ViewOrderData;
  labels?: Partial<ViewOrderLabels>;
  icons?: ViewOrderDetailsIcons;
}

const statusTone = (status: string): "green" | "amber" | "rose" | "blue" | "neutral" => {
  const norm = status.toUpperCase();
  if (norm === "PAID" || norm === "COMPLETED" || norm === "DELIVERED") return "green";
  if (norm === "PENDING_PAYMENT" || norm === "PENDING") return "amber";
  if (norm === "CANCELLED" || norm === "PAYMENT_FAILED") return "rose";
  if (norm === "PROCESSING" || norm === "FULFILLED" || norm === "SHIPPED") return "blue";
  return "neutral";
};

/**
 * Enterprise read-only Customer Storefront Order view matching SimpliShelf-Admin standards
 * with master cards for order specifications, customer destination address, items breakdown,
 * shipment dispatch status, financial total & payment wallet details, and audit trail.
 */
export function ViewOrderDetails({
  data,
  labels: suppliedLabels,
  icons,
  className,
  style,
  testId = "view-order-details",
}: Readonly<ViewOrderDetailsProps>): JSX.Element {
  const labels: ViewOrderLabels = {
    ...DEFAULT_VIEW_ORDER_LABELS,
    ...suppliedLabels,
    audit: { ...DEFAULT_VIEW_ORDER_LABELS.audit, ...suppliedLabels?.audit },
  };
  const format = (value: unknown): string =>
    value == null || value === "" ? labels.empty : String(value);

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return "—";
    const cur = data.currency ?? "USD";
    return new Intl.NumberFormat("en-US", { style: "currency", currency: cur }).format(amount);
  };

  const customerName = data.customerName ?? [data.customerFirstName, data.customerLastName].filter(Boolean).join(" ");
  const address = data.shippingAddress;
  const payment = data.paymentMethod;

  return (
    <div
      className={`${styles.root} ${className ?? ""}`.trim()}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      {/* Master Card 1: Order Details & Status */}
      <section className={styles.card} data-testid={`${testId}-details-card`} data-test-id={`${testId}-details-card`}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            {resolveOpsIcon(icons?.details, <ShoppingBagOutlinedIcon />)} {labels.title}
          </OpsText>
          {labels.subtitle && (
            <OpsText kind="secondary" component="p">
              {labels.subtitle}
            </OpsText>
          )}
        </header>

        <dl className={styles.fields}>
          <div className={styles.field}>
            <dt>{labels.orderId}</dt>
            <dd style={{ color: "#087d70", fontWeight: 700, fontSize: "1.05rem" }}>
              {typeof data.storefrontOrderId === "number" ? `#ORD-${data.storefrontOrderId}` : String(data.storefrontOrderId)}
            </dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.client}</dt>
            <dd style={{ fontWeight: 600 }}>{format(data.clientName ?? (data.clientId ? `Client #${data.clientId}` : "Direct Retail"))}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.storefront}</dt>
            <dd>{format(data.webTemplateName ?? (data.webTemplateId ? `Storefront #${data.webTemplateId}` : "US Online Storefront"))}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.currency}</dt>
            <dd>{format(data.currency ?? "USD")}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.placedAt}</dt>
            <dd>{data.createdAt ? String(data.createdAt) : labels.empty}</dd>
          </div>
        </dl>

        <div className={styles.flags}>
          <GridChip label={data.orderStatus} tone={statusTone(data.orderStatus)} size="medium" />
        </div>
      </section>

      {/* Master Card 2: Customer & Shipping Contact */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            {resolveOpsIcon(icons?.customer, <PlaceOutlinedIcon />)} {labels.customerTitle}
          </OpsText>
          {labels.customerSubtitle && (
            <OpsText kind="secondary" component="p">
              {labels.customerSubtitle}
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
          {/* Customer Profile Box */}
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
              Customer Information
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  backgroundColor: "#e8f5ec",
                  color: "#087d70",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: "0.95rem",
                }}
              >
                {(customerName[0] ?? "C").toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: "0.95rem", fontWeight: 700, color: "#243b31" }}>
                  {format(customerName || "Customer")}
                </div>
                <div style={{ fontSize: "0.82rem", color: "#6a7e71" }}>Verified Retail Buyer</div>
              </div>
            </div>

            {data.customerEmail && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.88rem", color: "#087d70" }}>
                <EmailOutlinedIcon fontSize="small" style={{ color: "#087d70" }} />
                <a
                  href={`mailto:${data.customerEmail}`}
                  style={{ color: "#087d70", textDecoration: "none", fontWeight: 600 }}
                >
                  {data.customerEmail}
                </a>
              </div>
            )}

            {data.customerPhone && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.88rem", color: "#475569" }}>
                <PhoneOutlinedIcon fontSize="small" style={{ color: "#64748b" }} />
                <span>{data.customerPhone}</span>
              </div>
            )}
          </div>

          {/* Delivery Destination Box */}
          <div
            style={{
              padding: 18,
              borderRadius: 12,
              border: "1px solid #dce9df",
              backgroundColor: "#f9fcf9",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <GridChip label="Delivery Destination" tone="teal" size="small" />
              <span style={{ fontSize: "0.88rem", fontWeight: 700, color: "#1e3a2b" }}>
                {address?.nameOnAddress ?? customerName}
              </span>
            </div>
            <div style={{ fontSize: "0.92rem", color: "#2d4a3a", lineHeight: 1.6 }}>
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
        </div>
      </section>

      {/* Master Card 3: Ordered Products */}
      {data.lines && data.lines.length > 0 && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.items, <ShoppingCartOutlinedIcon />)} {labels.itemsTitle}
            </OpsText>
            {labels.itemsSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.itemsSubtitle}
              </OpsText>
            )}
          </header>

          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "separate",
                borderSpacing: 0,
                fontSize: "0.88rem",
              }}
            >
              <thead>
                <tr style={{ backgroundColor: "#f4f8f5", color: "#475569", textAlign: "left" }}>
                  <th style={{ padding: "10px 14px", borderBottom: "1px solid #dce9df", borderRadius: "8px 0 0 8px" }}>SKU</th>
                  <th style={{ padding: "10px 14px", borderBottom: "1px solid #dce9df" }}>Product</th>
                  <th style={{ padding: "10px 14px", borderBottom: "1px solid #dce9df" }}>Variant</th>
                  <th style={{ padding: "10px 14px", borderBottom: "1px solid #dce9df", textAlign: "right" }}>Quantity</th>
                  <th style={{ padding: "10px 14px", borderBottom: "1px solid #dce9df", textAlign: "right" }}>Unit Price</th>
                  <th style={{ padding: "10px 14px", borderBottom: "1px solid #dce9df", borderRadius: "0 8px 8px 0", textAlign: "right" }}>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {data.lines.map((line, idx) => {
                  const lineTotal = line.lineTotal ?? (line.quantity * line.unitPrice);
                  return (
                    <tr
                      key={`${line.sku}-${idx}`}
                      style={{
                        borderBottom: "1px solid #eef3ef",
                        backgroundColor: idx % 2 === 0 ? "#fff" : "#fafcfa",
                      }}
                    >
                      <td style={{ padding: "12px 14px", fontWeight: 600, color: "#087d70" }}>{line.sku}</td>
                      <td style={{ padding: "12px 14px", fontWeight: 600, color: "#1e293b" }}>
                        {line.brand && <span style={{ color: "#64748b", fontWeight: 500 }}>{line.brand} · </span>}
                        {line.title}
                      </td>
                      <td style={{ padding: "12px 14px", color: "#475569" }}>{line.variant ?? "—"}</td>
                      <td style={{ padding: "12px 14px", textAlign: "right", fontWeight: 700, color: "#087d70" }}>
                        {line.quantity.toLocaleString()}
                      </td>
                      <td style={{ padding: "12px 14px", textAlign: "right", color: "#475569" }}>
                        {formatCurrency(line.unitPrice)}
                      </td>
                      <td style={{ padding: "12px 14px", textAlign: "right", fontWeight: 700, color: "#1e293b" }}>
                        {formatCurrency(lineTotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Master Card 4: Shipments Fulfillment */}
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

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))", gap: 16 }}>
            {data.shipments.map((shipment, idx) => (
              <div
                key={`${shipment.fulfillmentLocationName}-${idx}`}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  border: "1px solid #dce9df",
                  backgroundColor: "#fff",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontWeight: 700, color: "#1e3a2b", fontSize: "0.95rem" }}>
                    Fulfillment Hub: {shipment.fulfillmentLocationName ?? "Regional Distribution Hub"}
                  </div>
                  <GridChip label={shipment.status ?? "Dispatched"} tone="teal" size="small" />
                </div>
                <div style={{ fontSize: "0.85rem", color: "#475569", lineHeight: 1.5 }}>
                  {shipment.packageName && (
                    <div>
                      <strong>Packaging:</strong> {shipment.packageName}
                    </div>
                  )}
                  {shipment.courierName && (
                    <div>
                      <strong>Carrier Service:</strong> {shipment.courierName} {shipment.serviceName ? `· ${shipment.serviceName}` : ""}
                    </div>
                  )}
                  {shipment.trackingNumber && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <strong>Tracking:</strong>{" "}
                      <span style={{ fontFamily: "monospace", color: "#087d70", fontWeight: 600 }}>
                        {shipment.trackingNumber}
                      </span>
                      {shipment.trackingUrl && (
                        <a href={shipment.trackingUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#087d70" }}>
                          <OpenInNewOutlinedIcon fontSize="inherit" />
                        </a>
                      )}
                    </div>
                  )}
                  {shipment.estimatedDeliveryDate && (
                    <div>
                      <strong>Est. Delivery:</strong> {shipment.estimatedDeliveryDate}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Master Card 5: Financial Breakdown & Payment Wallet Card */}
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
            marginBottom: 18,
          }}
        >
          <div style={{ padding: 14, borderRadius: 10, border: "1px solid #e0ebe2", backgroundColor: "#f8fbf8" }}>
            <div style={{ fontSize: "0.82rem", color: "#6a7e71", fontWeight: 600 }}>Products Subtotal</div>
            <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#1e293b", marginTop: 4 }}>
              {formatCurrency(data.productsSubtotal)}
            </div>
          </div>
          {data.totalDiscount !== undefined && data.totalDiscount > 0 && (
            <div style={{ padding: 14, borderRadius: 10, border: "1px solid #fed7aa", backgroundColor: "#fffbeb" }}>
              <div style={{ fontSize: "0.82rem", color: "#b45309", fontWeight: 600 }}>Total Discount</div>
              <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#b45309", marginTop: 4 }}>
                -{formatCurrency(data.totalDiscount)}
              </div>
            </div>
          )}
          <div style={{ padding: 14, borderRadius: 10, border: "1px solid #e0ebe2", backgroundColor: "#f8fbf8" }}>
            <div style={{ fontSize: "0.82rem", color: "#6a7e71", fontWeight: 600 }}>Shipping & Tax</div>
            <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#1e293b", marginTop: 4 }}>
              {formatCurrency((data.totalShipping ?? 0) + (data.salesTax ?? 0) + (data.packagingFee ?? 0))}
            </div>
          </div>
          <div style={{ padding: 14, borderRadius: 10, border: "1px solid #bbf7d0", backgroundColor: "#f0fdf4" }}>
            <div style={{ fontSize: "0.82rem", color: "#15803d", fontWeight: 600 }}>Grand Total</div>
            <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#087d70", marginTop: 4 }}>
              {formatCurrency(data.grandTotal)}
            </div>
          </div>
        </div>

        {payment && (
          <div
            style={{
              padding: 16,
              borderRadius: 12,
              border: "1px solid #dce9df",
              backgroundColor: "#f9fcf9",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <CreditCardOutlinedIcon style={{ color: "#087d70", fontSize: 28 }} />
              <div>
                <div style={{ fontWeight: 700, color: "#1e293b", fontSize: "0.92rem" }}>
                  {payment.brand ?? "Credit Card"} ending in {payment.last4 ?? "4242"}
                </div>
                {payment.cardholderName && (
                  <div style={{ fontSize: "0.82rem", color: "#64748b" }}>
                    Cardholder: {payment.cardholderName}
                  </div>
                )}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {payment.transactionId && (
                <span style={{ fontSize: "0.8rem", color: "#64748b", fontFamily: "monospace" }}>
                  Auth ID: {payment.transactionId}
                </span>
              )}
              <GridChip label={payment.status ?? "Paid"} tone="green" size="small" />
            </div>
          </div>
        )}
      </section>

      {/* Master Card 6: Internal Notes (optional) */}
      {data.notes && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.notes, <NotesOutlinedIcon />)} {labels.notesTitle ?? "Order notes"}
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

      {/* Master Card 7: Record Activity / Audit Trail */}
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

export { ViewOrderDetails as ViewOrder };
