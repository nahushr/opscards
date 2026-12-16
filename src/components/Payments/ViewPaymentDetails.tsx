import type { CSSProperties } from "react";
import type { OpsViewFieldsProps } from "../../models";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import SwapHorizOutlinedIcon from "@mui/icons-material/SwapHorizOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import DataObjectOutlinedIcon from "@mui/icons-material/DataObjectOutlined";
import { GridShippingAddressCell, type GridShippingAddressData } from "../Grid/GridShippingAddressCell";
import { ContactDetailsCard } from "../Grid/ContactDetailsCard";
import { TableAsJson } from "../Grid/TableAsJson";
import { StorefrontOrderSummary } from "../OrderAndShipments/StorefrontOrderSummary";
import paymentStyles from "../../styles/payments.module.scss";
import { AuditTrailCard } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import styles from "../../styles/viewProductDetails.module.scss";

/** Fields supplied by the payment API and PaymentsGrid. Money fields are in major units;
 * the Paise alternatives are used only when their corresponding major value is absent. */
export interface ViewPaymentData {
  paymentId?: string | number; entityType?: string; entityId?: string | number; description?: string;
  customerName?: string; customerEmail?: string; customerPhone?: string;
  billingAddress?: GridShippingAddressData | string | null; shippingAddress?: GridShippingAddressData | string | null;
  paymentType?: string; isRefund?: boolean; refundId?: string | number;
  paymentGateway?: string; paymentMethod?: string; paymentStatus?: string; currency?: string; isTestPayment?: boolean;
  orderAmount?: number; orderAmountPaise?: number; amountPaid?: number; amountPaidPaise?: number;
  razorpayFee?: number; razorpayFeePaise?: number; razorpayTax?: number; razorpayTaxPaise?: number;
  amountRefunded?: number; amountRefundedPaise?: number;
  cardNetwork?: string; cardLast4?: string; cardType?: string; cardIssuer?: string; cardInternational?: boolean;
  emiTenure?: number; upiVpa?: string; upiTransactionId?: string; bankCode?: string; bankName?: string; walletName?: string;
  stripeCheckoutSessionId?: string; stripePaymentIntentId?: string; paypalOrderId?: string; paypalCaptureId?: string;
  razorpayOrderId?: string; razorpayPaymentId?: string; razorpayReceipt?: string; razorpayCustomerId?: string; invoiceId?: string;
  refundStatus?: string; refundCount?: number; lastRefundId?: string; lastRefundAt?: string | Date;
  settlementStatus?: string; settlementId?: string; settledAt?: string | Date;
  paymentDate?: string | Date; capturedAt?: string | Date; orderCreatedAt?: string | Date; orderExpiresAt?: string | Date;
  errorCode?: string; errorDescription?: string; errorSource?: string; errorReason?: string; notes?: string;
  paymentMetadata?: unknown; responsePayload?: unknown; payerIpAddress?: string; payerUserAgent?: string;
  createdUser?: GridAuditActor | string | null; modifiedUser?: GridAuditActor | string | null;
  createdByUser?: GridAuditActor | string | null; modifiedByUser?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null; updatedAt?: string | number | Date | null;
}

export interface ViewPaymentDetailsIcons {
  payment?: OpsIconValue;
  customer?: OpsIconValue;
  refund?: OpsIconValue;
  method?: OpsIconValue;
  timeline?: OpsIconValue;
  references?: OpsIconValue;
  error?: OpsIconValue;
  metadata?: OpsIconValue;
  notes?: OpsIconValue;
  audit?: OpsIconValue;
}

export interface ViewPaymentDetailsProps extends OpsViewFieldsProps {
  data: ViewPaymentData;
  icons?: ViewPaymentDetailsIcons;
  locale?: string;
}
type Field = { label: string; value?: unknown };

function display(value: unknown): string {
  if (value == null || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value).replaceAll("_", " ");
}
function date(value: string | Date | undefined, locale: string): string {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });
}
function amount(value: number | undefined, minor: number | undefined, currency: string | undefined, locale: string): string {
  const number = value ?? (minor == null ? undefined : minor / 100);
  if (number == null || !Number.isFinite(number)) return "—";
  if (!currency) return new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(number);
  try { return new Intl.NumberFormat(locale, { style: "currency", currency }).format(number); }
  catch { return `${currency || ""} ${number.toFixed(2)}`.trim(); }
}
function auditActor(actor?: GridAuditActor | string | null): GridAuditActor | string | null | undefined {
  if (typeof actor !== "string") {
    if (actor && !actor.name && !actor.firstName && !actor.lastName && (actor.email || actor.emailAddress)) {
      const resolved = auditActor(actor.email || actor.emailAddress);
      return typeof resolved === "object" ? { ...actor, name: resolved?.name } : actor;
    }
    return actor;
  }
  if (!actor.includes("@")) return actor;
  const name = actor.split("@")[0].split(/[._-]+/).filter(Boolean).map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  return { name, email: actor };
}
const summaryLabels = { eyebrow: "Payment summary", title: "Price breakdown", products: "Order amount", discounts: "Discounts", packaging: "Packaging", shipping: "Shipping", insurance: "Insurance", salesTax: "Tax", total: "Amount paid" };
function Fields({ fields }: { fields: Field[] }): JSX.Element {
  return <dl className={styles.fields}>{fields.map(({ label, value }) => <div className={styles.field} key={label}><dt>{label}</dt><dd>{display(value)}</dd></div>)}</dl>;
}
function Section({ icon, title, subtitle, children }: { icon: React.ReactNode; title: string; subtitle: string; children: React.ReactNode }): JSX.Element {
  return <section className={styles.card}><header className={styles.header}><h3>{icon} {title}</h3><p>{subtitle}</p></header>{children}</section>;
}

/** Read-only payment detail view, using the same fields supplied to PaymentsGrid. */
export function ViewPaymentDetails({ data, icons, detailFields, className, style, testId = "view-payment-details", locale = "en-US" }: Readonly<ViewPaymentDetailsProps>): JSX.Element {
  const money = (value?: number, minor?: number) => amount(value, minor, data.currency, locale);
  const isRefund = data.isRefund === true || /^(REFUND|PARTIAL_REFUND)$/i.test(data.paymentType ?? "");
  const when = (value?: string | Date) => date(value, locale);
  const references: Field[] = [
    { label: "Invoice", value: data.invoiceId }, { label: "PayPal order", value: data.paypalOrderId },
    { label: "PayPal capture", value: data.paypalCaptureId }, { label: "Razorpay order", value: data.razorpayOrderId },
    { label: "Razorpay payment", value: data.razorpayPaymentId }, { label: "Razorpay receipt", value: data.razorpayReceipt },
    { label: "Razorpay customer", value: data.razorpayCustomerId }, { label: "UPI transaction", value: data.upiTransactionId },
  ].filter(field => field.value != null && field.value !== "");
  const instrument: Field[] = [
    { label: "Method", value: data.paymentMethod }, { label: "Card network", value: data.cardNetwork },
    { label: "Card ending", value: data.cardLast4 ? `•••• ${data.cardLast4}` : undefined },
    { label: "Card type", value: data.cardType }, { label: "Issuer", value: data.cardIssuer },
    { label: "International card", value: data.cardInternational }, { label: "EMI tenure", value: data.emiTenure != null ? `${data.emiTenure} months` : undefined },
    { label: "UPI address", value: data.upiVpa }, { label: "Bank", value: data.bankName },
    { label: "Bank code", value: data.bankCode }, { label: "Wallet", value: data.walletName },
  ].filter(field => field.value != null && field.value !== "");
  const metadata = data.paymentMetadata != null && data.responsePayload != null
    ? { paymentMetadata: data.paymentMetadata, gatewayResponse: data.responsePayload }
    : data.paymentMetadata ?? data.responsePayload;
  let parsedMetadata = metadata;
  if (typeof metadata === "string") { try { parsedMetadata = JSON.parse(metadata); } catch { parsedMetadata = metadata; } }
  const summaryRows = [
    { key: "order", label: "Order amount", value: money(data.orderAmount, data.orderAmountPaise) },
    ...(data.razorpayFee != null || data.razorpayFeePaise != null ? [{ key: "fee", label: "Gateway fee", value: money(data.razorpayFee, data.razorpayFeePaise) }] : []),
    ...(data.razorpayTax != null || data.razorpayTaxPaise != null ? [{ key: "tax", label: "Gateway tax", value: money(data.razorpayTax, data.razorpayTaxPaise) }] : []),
  ];
  return <article className={[styles.root, paymentStyles.paymentDetails, className].filter(Boolean).join(" ")} style={{ width: "100%", minWidth: 0, ...style } as CSSProperties} data-testid={testId} data-test-id={testId}>
    <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />
    <Section icon={resolveOpsIcon(icons?.payment, <ReceiptLongOutlinedIcon />)} title={`${isRefund ? "Refund" : "Payment"}${data.paymentId != null ? ` #${data.paymentId}` : " details"}`} subtitle={data.description || "Payment status, source and transaction details"}>
      <div className={paymentStyles.highlights}>
        <div><span>Status</span><strong data-status={(isRefund ? data.refundStatus ?? data.paymentStatus : data.paymentStatus)?.toLowerCase()}>{display(isRefund ? data.refundStatus ?? data.paymentStatus : data.paymentStatus)}</strong></div>
        <div><span>Gateway</span><strong>{display(data.paymentGateway)}</strong></div>
        {data.isTestPayment != null && <div><span>Environment</span><strong>{data.isTestPayment ? "Test" : "Live"}</strong></div>}
      </div>
      <Fields fields={[{ label: "Source", value: data.entityType }, { label: "Source ID", value: data.entityId }, { label: "Payment ID", value: data.paymentId }, { label: "Currency", value: data.currency }]} />
    </Section>
    <Section icon={resolveOpsIcon(icons?.customer, <PersonOutlineOutlinedIcon />)} title="Customer" subtitle="Customer associated with this payment">
      <ContactDetailsCard data={{ name: data.customerName, email: data.customerEmail, phone: data.customerPhone }} labels={{ emptyValue: "—" }} showAddress={false} testId={`${testId}-customer-contact`} />
      {(data.billingAddress || data.shippingAddress) && <div className={paymentStyles.addresses}>
        {data.billingAddress && <GridShippingAddressCell value={data.billingAddress} card addressLabel="Billing address" />}
        {data.shippingAddress && <GridShippingAddressCell value={data.shippingAddress} card addressLabel="Shipping address" />}
      </div>}
    </Section>
    {!isRefund && <StorefrontOrderSummary labels={summaryLabels} products="" discounts="" packaging="" shipping="" insurance="" salesTax="" rows={summaryRows} total={money(data.amountPaid, data.amountPaidPaise)} />}
    {isRefund && <Section icon={resolveOpsIcon(icons?.refund, <SwapHorizOutlinedIcon />)} title="Refund details" subtitle="Refund amount and transaction status">
      <div className={paymentStyles.refundAmount}><span>Amount refunded</span><strong>{money(data.amountRefunded, data.amountRefundedPaise)}</strong></div>
      <Fields fields={[{ label: "Refund ID", value: data.refundId ?? data.lastRefundId }, { label: "Refund status", value: data.refundStatus }, { label: "Refund count", value: data.refundCount }, { label: "Last refund", value: when(data.lastRefundAt) }]} />
    </Section>}
    <Section icon={resolveOpsIcon(icons?.method, <CreditCardOutlinedIcon />)} title="Payment method" subtitle="Gateway and payment instrument"><Fields fields={[{ label: "Gateway", value: data.paymentGateway }, ...instrument]} /></Section>
    <Section icon={resolveOpsIcon(icons?.timeline, <ScheduleOutlinedIcon />)} title="Payment timeline" subtitle="Transaction and order dates"><Fields fields={[{ label: "Payment date", value: when(data.paymentDate) }, { label: "Captured at", value: when(data.capturedAt) }, { label: "Order created", value: when(data.orderCreatedAt) }, { label: "Order expires", value: when(data.orderExpiresAt) }]} /></Section>
    {references.length > 0 && <Section icon={resolveOpsIcon(icons?.references, <ReceiptLongOutlinedIcon />)} title="Provider references" subtitle="Payment gateway and invoice identifiers"><Fields fields={references} /></Section>}
    {(data.errorCode || data.errorDescription || data.errorSource || data.errorReason) && <Section icon={resolveOpsIcon(icons?.error, <ReceiptLongOutlinedIcon />)} title="Payment error" subtitle="Details reported by the payment provider"><Fields fields={[{ label: "Code", value: data.errorCode }, { label: "Description", value: data.errorDescription }, { label: "Source", value: data.errorSource }, { label: "Reason", value: data.errorReason }]} /></Section>}
    {(parsedMetadata != null || data.payerIpAddress || data.payerUserAgent) && (
      <Section icon={resolveOpsIcon(icons?.metadata, <DataObjectOutlinedIcon />)} title="Gateway metadata" subtitle="Provider and payer information">
        {(data.payerIpAddress || data.payerUserAgent) && (
          <Fields
            fields={[
              { label: "Payer IP address", value: data.payerIpAddress },
              { label: "User agent", value: data.payerUserAgent },
            ]}
          />
        )}
        {parsedMetadata != null && (
          <div className={(data.payerIpAddress || data.payerUserAgent) ? paymentStyles.metadata : undefined}>
            <TableAsJson
              data={parsedMetadata}
              title=""
              subtitle=""
              card={false}
              showCopyButton
            />
          </div>
        )}
      </Section>
    )}
    {data.notes && <Section icon={resolveOpsIcon(icons?.notes, <ReceiptLongOutlinedIcon />)} title="Notes" subtitle="Internal payment notes"><p className={styles.notes}>{data.notes}</p></Section>}
    <AuditTrailCard createdBy={auditActor(data.createdByUser ?? data.createdUser)} createdAt={data.createdAt} modifiedBy={auditActor(data.modifiedByUser ?? data.modifiedUser)} modifiedAt={data.updatedAt} icon={resolveOpsIcon(icons?.audit)} labels={{ title: "Audit trail", createdBy: "Created by", modifiedBy: "Modified by", emptyValue: "—", locale }} />
  </article>;
}
