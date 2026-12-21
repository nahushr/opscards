import type { CSSProperties, ReactNode } from "react";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import AlternateEmailOutlinedIcon from "@mui/icons-material/AlternateEmailOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import CurrencyExchangeOutlinedIcon from "@mui/icons-material/CurrencyExchangeOutlined";
import DataObjectOutlinedIcon from "@mui/icons-material/DataObjectOutlined";
import DevicesOutlinedIcon from "@mui/icons-material/DevicesOutlined";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import NumbersOutlinedIcon from "@mui/icons-material/NumbersOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import SourceOutlinedIcon from "@mui/icons-material/SourceOutlined";
import SwapHorizOutlinedIcon from "@mui/icons-material/SwapHorizOutlined";
import TagOutlinedIcon from "@mui/icons-material/TagOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import type { OpsViewFieldsProps } from "../../models";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
import { OpsText } from "../Primitives/typography";
import { GridChip } from "../Grid/GridChip";
import { GridShippingAddressCell, type GridShippingAddressData } from "../Grid/GridShippingAddressCell";
import { ContactDetailsCard } from "../Grid/ContactDetailsCard";
import { TableAsJson } from "../Grid/TableAsJson";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { OrderSummaryCard, type OrderSummaryLine, type OrderSummaryLineIcons } from "../OrderAndShipments/OrderSummaryCard";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import { DEFAULT_AUDIT_TRAIL_LABELS } from "../Tables/defaultGridLabels";
import paymentStyles from "../../styles/payments.module.scss";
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
  productsSubtotal?: number; totalDiscount?: number; packagingFee?: number; shippingFee?: number;
  insuranceFee?: number; subtotalBeforeTax?: number; taxAmount?: number;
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
  financials?: OpsIconValue;
  financialLineIcons?: OrderSummaryLineIcons;
  financialTotalIcon?: OpsIconValue;
  refund?: OpsIconValue;
  method?: OpsIconValue;
  timeline?: OpsIconValue;
  references?: OpsIconValue;
  error?: OpsIconValue;
  metadata?: OpsIconValue;
  notes?: OpsIconValue;
  audit?: OpsIconValue;
  source?: OpsIconValue;
  sourceId?: OpsIconValue;
  paymentId?: OpsIconValue;
  paymentType?: OpsIconValue;
  currency?: OpsIconValue;
  gateway?: OpsIconValue;
  environment?: OpsIconValue;
  status?: OpsIconValue;
  settlementStatus?: OpsIconValue;
  settlementId?: OpsIconValue;
  settledAt?: OpsIconValue;
  paymentMethod?: OpsIconValue;
  cardNetwork?: OpsIconValue;
  cardLast4?: OpsIconValue;
  cardType?: OpsIconValue;
  cardIssuer?: OpsIconValue;
  cardInternational?: OpsIconValue;
  emiTenure?: OpsIconValue;
  upiVpa?: OpsIconValue;
  bankName?: OpsIconValue;
  bankCode?: OpsIconValue;
  walletName?: OpsIconValue;
  paymentDate?: OpsIconValue;
  capturedAt?: OpsIconValue;
  orderCreatedAt?: OpsIconValue;
  orderExpiresAt?: OpsIconValue;
  invoiceId?: OpsIconValue;
  paypalOrderId?: OpsIconValue;
  paypalCaptureId?: OpsIconValue;
  stripePaymentIntentId?: OpsIconValue;
  stripeCheckoutSessionId?: OpsIconValue;
  razorpayOrderId?: OpsIconValue;
  razorpayPaymentId?: OpsIconValue;
  razorpayReceipt?: OpsIconValue;
  razorpayCustomerId?: OpsIconValue;
  upiTransactionId?: OpsIconValue;
  payerIpAddress?: OpsIconValue;
  payerUserAgent?: OpsIconValue;
  refundId?: OpsIconValue;
  refundStatus?: OpsIconValue;
  refundCount?: OpsIconValue;
  lastRefundAt?: OpsIconValue;
}

export interface ViewPaymentDetailsLabels {
  paymentTitle?: string;
  paymentSubtitle?: string;
  customerTitle?: string;
  customerSubtitle?: string;
  financialsTitle?: string;
  financialsSubtitle?: string;
  refundTitle?: string;
  refundSubtitle?: string;
  methodTitle?: string;
  methodSubtitle?: string;
  timelineTitle?: string;
  timelineSubtitle?: string;
  referencesTitle?: string;
  referencesSubtitle?: string;
  errorTitle?: string;
  errorSubtitle?: string;
  metadataTitle?: string;
  metadataSubtitle?: string;
  notesTitle?: string;
  notesSubtitle?: string;
  audit?: AuditTrailCardLabels;
  empty?: string;
}

export const DEFAULT_VIEW_PAYMENT_DETAILS_LABELS: Required<Omit<ViewPaymentDetailsLabels, "paymentTitle" | "paymentSubtitle" | "audit">> & {
  audit: AuditTrailCardLabels;
} = {
  customerTitle: "Customer & addresses",
  customerSubtitle: "Payer contact details, billing address, and shipping destination",
  financialsTitle: "Financial breakdown",
  financialsSubtitle: "Order amount, gateway fees, taxes, and net settlement",
  refundTitle: "Refund details",
  refundSubtitle: "Refund amount, reference ID, and transaction status",
  methodTitle: "Payment method",
  methodSubtitle: "Gateway, card network, and instrument metadata",
  timelineTitle: "Timeline & settlement",
  timelineSubtitle: "Authorization, capture, settlement, and order timestamps",
  referencesTitle: "Provider references",
  referencesSubtitle: "Gateway transaction, capture, and invoice identifiers",
  errorTitle: "Payment error",
  errorSubtitle: "Failure diagnostics reported by the payment provider",
  metadataTitle: "Gateway metadata",
  metadataSubtitle: "Payer network telemetry and raw provider payload",
  notesTitle: "Internal notes",
  notesSubtitle: "Internal payment operations notes",
  audit: { ...DEFAULT_AUDIT_TRAIL_LABELS, title: "Audit trail" },
  empty: "—",
};

export interface ViewPaymentDetailsProps extends OpsViewFieldsProps {
  data: ViewPaymentData;
  icons?: ViewPaymentDetailsIcons;
  labels?: Partial<ViewPaymentDetailsLabels>;
  locale?: string;
  disabledBgCard?: boolean;
}

type FieldIconKey = Exclude<keyof ViewPaymentDetailsIcons, "financialLineIcons">;

type FieldEntry = {
  key: FieldIconKey;
  label: string;
  value?: unknown;
  fallbackIcon: ReactNode;
};

function display(value: unknown, empty = "—"): string {
  if (value == null || value === "") return empty;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value).replaceAll("_", " ");
}

function date(value: string | Date | undefined, locale: string, empty = "—"): string {
  if (!value) return empty;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });
}

function amount(value: number | undefined, minor: number | undefined, currency: string | undefined, locale: string, empty = "—"): string {
  const number = value ?? (minor == null ? undefined : minor / 100);
  if (number == null || !Number.isFinite(number)) return empty;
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

function statusChipTone(status?: string): "success" | "warning" | "error" | "neutral" {
  const normalized = status?.toLowerCase() ?? "";
  if (/captured|paid|settled|succeeded|complete/.test(normalized)) return "success";
  if (/fail|reject|declin|error|void/.test(normalized)) return "error";
  if (/pending|process|auth|refund/.test(normalized)) return "warning";
  return "neutral";
}

function Section({
  icon,
  title,
  subtitle,
  testId,
  children,
}: {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  testId?: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <section className={styles.card} data-testid={testId} data-test-id={testId}>
      <header className={styles.header}>
        <OpsText kind="heading" component="h3">
          {icon} {title}
        </OpsText>
        {subtitle && (
          <OpsText kind="secondary" component="p">
            {subtitle}
          </OpsText>
        )}
      </header>
      {children}
    </section>
  );
}

/** Read-only payment detail view using the shared green master-card design and prop-driven icons. */
export function ViewPaymentDetails({
  data,
  icons,
  labels: suppliedLabels,
  detailFields,
  className,
  style,
  testId = "view-payment-details",
  locale = "en-US",
  disabledBgCard = false,
}: Readonly<ViewPaymentDetailsProps>): JSX.Element {
  const labels = { ...DEFAULT_VIEW_PAYMENT_DETAILS_LABELS, ...suppliedLabels, audit: { ...DEFAULT_VIEW_PAYMENT_DETAILS_LABELS.audit, ...suppliedLabels?.audit } };
  const money = (value?: number, minor?: number) => amount(value, minor, data.currency, locale, labels.empty);
  const isRefund = data.isRefund === true || /^(REFUND|PARTIAL_REFUND)$/i.test(data.paymentType ?? "");
  const when = (value?: string | Date) => date(value, locale, labels.empty);

  const renderFields = (entries: readonly FieldEntry[]) => (
    <dl className={styles.fields}>
      {entries.map(({ key, label, value, fallbackIcon }, index) => {
        const iconNode = resolveOpsIcon(icons?.[key], fallbackIcon);
        return (
          <div className={styles.field} key={`${String(key)}-${index}`} data-testid={`${testId}-field-${String(key)}`}>
            <dt>
              <span className={styles.fieldLabel}>
                {iconNode != null && (
                  <span className={styles.fieldLabelIcon} aria-hidden="true">
                    {iconNode}
                  </span>
                )}
                <span>{label}</span>
              </span>
            </dt>
            <dd>{display(value, labels.empty)}</dd>
          </div>
        );
      })}
    </dl>
  );

  const references = ([
    { key: "invoiceId", label: "Invoice ID", value: data.invoiceId, fallbackIcon: <ReceiptLongOutlinedIcon /> },
    { key: "paypalOrderId", label: "PayPal order", value: data.paypalOrderId, fallbackIcon: <ConfirmationNumberOutlinedIcon /> },
    { key: "paypalCaptureId", label: "PayPal capture", value: data.paypalCaptureId, fallbackIcon: <VerifiedUserOutlinedIcon /> },
    { key: "stripePaymentIntentId", label: "Stripe payment intent", value: data.stripePaymentIntentId, fallbackIcon: <TagOutlinedIcon /> },
    { key: "stripeCheckoutSessionId", label: "Stripe session", value: data.stripeCheckoutSessionId, fallbackIcon: <TagOutlinedIcon /> },
    { key: "razorpayOrderId", label: "Razorpay order", value: data.razorpayOrderId, fallbackIcon: <ConfirmationNumberOutlinedIcon /> },
    { key: "razorpayPaymentId", label: "Razorpay payment", value: data.razorpayPaymentId, fallbackIcon: <PaymentsOutlinedIcon /> },
    { key: "razorpayReceipt", label: "Razorpay receipt", value: data.razorpayReceipt, fallbackIcon: <ReceiptLongOutlinedIcon /> },
    { key: "razorpayCustomerId", label: "Razorpay customer", value: data.razorpayCustomerId, fallbackIcon: <BadgeOutlinedIcon /> },
    { key: "upiTransactionId", label: "UPI transaction", value: data.upiTransactionId, fallbackIcon: <SwapHorizOutlinedIcon /> },
  ] satisfies FieldEntry[]).filter(field => field.value != null && field.value !== "");

  const instrument = ([
    { key: "paymentMethod", label: "Method", value: data.paymentMethod, fallbackIcon: <CreditCardOutlinedIcon /> },
    { key: "cardNetwork", label: "Card network", value: data.cardNetwork, fallbackIcon: <CreditCardOutlinedIcon /> },
    { key: "cardLast4", label: "Card ending", value: data.cardLast4 ? `•••• ${data.cardLast4}` : undefined, fallbackIcon: <NumbersOutlinedIcon /> },
    { key: "cardType", label: "Card type", value: data.cardType, fallbackIcon: <BadgeOutlinedIcon /> },
    { key: "cardIssuer", label: "Issuer", value: data.cardIssuer, fallbackIcon: <AccountBalanceOutlinedIcon /> },
    { key: "cardInternational", label: "International card", value: data.cardInternational, fallbackIcon: <PublicOutlinedIcon /> },
    { key: "emiTenure", label: "EMI tenure", value: data.emiTenure != null ? `${data.emiTenure} months` : undefined, fallbackIcon: <ScheduleOutlinedIcon /> },
    { key: "upiVpa", label: "UPI address", value: data.upiVpa, fallbackIcon: <AlternateEmailOutlinedIcon /> },
    { key: "bankName", label: "Bank", value: data.bankName, fallbackIcon: <AccountBalanceOutlinedIcon /> },
    { key: "bankCode", label: "Bank code", value: data.bankCode, fallbackIcon: <TagOutlinedIcon /> },
    { key: "walletName", label: "Wallet", value: data.walletName, fallbackIcon: <AccountBalanceWalletOutlinedIcon /> },
  ] satisfies FieldEntry[]).filter(field => field.value != null && field.value !== "");

  const metadata = data.paymentMetadata != null && data.responsePayload != null
    ? { paymentMetadata: data.paymentMetadata, gatewayResponse: data.responsePayload }
    : data.paymentMetadata ?? data.responsePayload;
  let parsedMetadata = metadata;
  if (typeof metadata === "string") { try { parsedMetadata = JSON.parse(metadata); } catch { parsedMetadata = metadata; } }

  const hasDetailedBreakdown =
    data.productsSubtotal != null ||
    data.totalDiscount != null ||
    data.packagingFee != null ||
    data.shippingFee != null ||
    data.insuranceFee != null ||
    data.taxAmount != null;

  const summaryLines: OrderSummaryLine[] = [
    ...(data.productsSubtotal != null
      ? [{
          id: "products-subtotal",
          label: "Products",
          value: money(data.productsSubtotal),
          icon: icons?.financialLineIcons?.productsSubtotal ?? <ShoppingCartOutlinedIcon fontSize="small" aria-hidden="true" />,
        }]
      : !hasDetailedBreakdown
        ? [{
            id: "order-amount",
            label: "Order amount",
            value: money(data.orderAmount, data.orderAmountPaise),
            icon: icons?.financialLineIcons?.productsSubtotal ?? <ShoppingCartOutlinedIcon fontSize="small" aria-hidden="true" />,
          }]
        : []),
    ...(data.totalDiscount != null && data.totalDiscount > 0
      ? [{
          id: "discount",
          label: "Discounts",
          value: `−${money(data.totalDiscount)}`,
          icon: icons?.financialLineIcons?.totalDiscount ?? <SellOutlinedIcon fontSize="small" aria-hidden="true" />,
          tone: "discount" as const,
        }]
      : []),
    ...(data.packagingFee != null
      ? [{
          id: "packaging",
          label: "Packaging",
          value: money(data.packagingFee),
          icon: icons?.financialLineIcons?.packagingFee ?? <Inventory2OutlinedIcon fontSize="small" aria-hidden="true" />,
        }]
      : []),
    ...(data.shippingFee != null
      ? [{
          id: "shipping",
          label: "Shipping",
          value: money(data.shippingFee),
          icon: icons?.financialLineIcons?.shipping ?? <LocalShippingOutlinedIcon fontSize="small" aria-hidden="true" />,
        }]
      : []),
    ...(data.insuranceFee != null && data.insuranceFee > 0
      ? [{
          id: "insurance",
          label: "Insurance",
          value: money(data.insuranceFee),
          icon: <VerifiedUserOutlinedIcon fontSize="small" aria-hidden="true" />,
        }]
      : []),
    ...(data.subtotalBeforeTax != null
      ? [{
          id: "subtotal-before-tax",
          label: "Subtotal before tax",
          value: money(data.subtotalBeforeTax),
          icon: icons?.financialLineIcons?.subtotalBeforeTax ?? <AccountBalanceOutlinedIcon fontSize="small" aria-hidden="true" />,
          tone: "accent" as const,
          dividerBefore: true,
        }]
      : []),
    ...(data.taxAmount != null
      ? [{
          id: "sales-tax",
          label: "Tax",
          value: money(data.taxAmount),
          icon: icons?.financialLineIcons?.salesTax ?? <ReceiptLongOutlinedIcon fontSize="small" aria-hidden="true" />,
        }]
      : []),
    ...(data.amountRefunded != null && data.amountRefunded > 0
      ? [{
          id: "refunded",
          label: "Refunded",
          value: `−${money(data.amountRefunded, data.amountRefundedPaise)}`,
          icon: <SwapHorizOutlinedIcon fontSize="small" aria-hidden="true" />,
          tone: "discount" as const,
        }]
      : []),
  ];

  const primaryStatus = isRefund ? data.refundStatus ?? data.paymentStatus : data.paymentStatus;
  const headerTitle = suppliedLabels?.paymentTitle ?? `${isRefund ? "Refund" : "Payment"}${data.paymentId != null ? ` #${data.paymentId}` : " details"}`;
  const headerSubtitle = suppliedLabels?.paymentSubtitle ?? (data.description || "Payment status, source, gateway, and transaction breakdown");

  return (
    <article
      className={[styles.root, disabledBgCard ? styles.rootDisabledBgCard : "", paymentStyles.paymentDetails, className].filter(Boolean).join(" ")}
      style={{ width: "100%", minWidth: 0, ...style } as CSSProperties}
      data-testid={testId}
      data-test-id={testId}
    >
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />

      {/* Master Card 1: Payment Overview */}
      <Section
        icon={resolveOpsIcon(icons?.payment, <PaymentsOutlinedIcon />)}
        title={headerTitle}
        subtitle={headerSubtitle}
        testId={`${testId}-overview`}
      >
        <div className={paymentStyles.highlights}>
          <div>
            <span>Status</span>
            <strong data-status={primaryStatus?.toLowerCase()}>{display(primaryStatus, labels.empty)}</strong>
          </div>
          <div>
            <span>Gateway</span>
            <strong>{display(data.paymentGateway, labels.empty)}</strong>
          </div>
          {data.settlementStatus && (
            <div>
              <span>Settlement</span>
              <strong data-status={data.settlementStatus.toLowerCase()}>{display(data.settlementStatus, labels.empty)}</strong>
            </div>
          )}
          {data.isTestPayment != null && (
            <div>
              <span>Environment</span>
              <strong>{data.isTestPayment ? "Sandbox / Test" : "Live"}</strong>
            </div>
          )}
        </div>

        {renderFields([
          { key: "paymentId", label: "Payment ID", value: data.paymentId, fallbackIcon: <NumbersOutlinedIcon /> },
          { key: "source", label: "Source", value: data.entityType, fallbackIcon: <SourceOutlinedIcon /> },
          { key: "sourceId", label: "Source ID", value: data.entityId, fallbackIcon: <Inventory2OutlinedIcon /> },
          { key: "paymentType", label: "Transaction type", value: data.paymentType, fallbackIcon: <SwapHorizOutlinedIcon /> },
          { key: "currency", label: "Currency", value: data.currency, fallbackIcon: <CurrencyExchangeOutlinedIcon /> },
        ])}

        {(primaryStatus || data.settlementStatus || data.isTestPayment != null) && (
          <div className={styles.flags}>
            {primaryStatus && <GridChip label={display(primaryStatus)} tone={statusChipTone(primaryStatus)} />}
            {data.settlementStatus && <GridChip label={`Settlement: ${display(data.settlementStatus)}`} tone={statusChipTone(data.settlementStatus)} />}
            {data.isTestPayment != null && <GridChip label={data.isTestPayment ? "Test payment" : "Live payment"} tone={data.isTestPayment ? "neutral" : "success"} />}
          </div>
        )}
      </Section>

      {/* Master Card 2: Customer & Addresses */}
      <Section
        icon={resolveOpsIcon(icons?.customer, <PersonOutlineOutlinedIcon />)}
        title={labels.customerTitle}
        subtitle={labels.customerSubtitle}
        testId={`${testId}-customer`}
      >
        <div className={paymentStyles.addresses}>
          <ContactDetailsCard
            data={{ name: data.customerName, email: data.customerEmail, phone: data.customerPhone }}
            labels={{ emptyValue: labels.empty }}
            showAddress={false}
            testId={`${testId}-customer-contact`}
          />
          {data.billingAddress && <GridShippingAddressCell value={data.billingAddress} card addressLabel="Billing address" />}
          {data.shippingAddress && <GridShippingAddressCell value={data.shippingAddress} card addressLabel="Shipping address" />}
        </div>
      </Section>

      {/* Master Card 3: Financial Summary (reusing OrderSummaryCard in green OpsCards theme) */}
      {!isRefund && (
        <OrderSummaryCard
          title={labels.financialsTitle}
          description={labels.financialsSubtitle}
          icon={resolveOpsIcon(icons?.financials, <ReceiptLongOutlinedIcon />)}
          lines={summaryLines}
          totalLabel="Amount paid"
          totalIcon={icons?.financialTotalIcon ?? <VerifiedUserOutlinedIcon fontSize="small" aria-hidden="true" />}
          total={money(data.amountPaid, data.amountPaidPaise)}
          totalDetail={data.settlementStatus ? `Settlement: ${display(data.settlementStatus)}` : undefined}
          testId={`${testId}-financials`}
        />
      )}

      {isRefund && (
        <Section
          icon={resolveOpsIcon(icons?.refund, <SwapHorizOutlinedIcon />)}
          title={labels.refundTitle}
          subtitle={labels.refundSubtitle}
          testId={`${testId}-refund`}
        >
          <div className={paymentStyles.refundAmount}>
            <span>Amount refunded</span>
            <strong>{money(data.amountRefunded, data.amountRefundedPaise)}</strong>
          </div>
          {renderFields([
            { key: "refundId", label: "Refund ID", value: data.refundId ?? data.lastRefundId, fallbackIcon: <ConfirmationNumberOutlinedIcon /> },
            { key: "refundStatus", label: "Refund status", value: data.refundStatus, fallbackIcon: <VerifiedUserOutlinedIcon /> },
            { key: "refundCount", label: "Refund count", value: data.refundCount, fallbackIcon: <NumbersOutlinedIcon /> },
            { key: "lastRefundAt", label: "Last refund", value: when(data.lastRefundAt), fallbackIcon: <ScheduleOutlinedIcon /> },
          ])}
        </Section>
      )}

      {/* Master Card 4: Payment Method */}
      <Section
        icon={resolveOpsIcon(icons?.method, <CreditCardOutlinedIcon />)}
        title={labels.methodTitle}
        subtitle={labels.methodSubtitle}
        testId={`${testId}-method`}
      >
        {renderFields([
          { key: "gateway", label: "Gateway", value: data.paymentGateway, fallbackIcon: <SecurityOutlinedIcon /> },
          ...instrument,
        ])}
      </Section>

      {/* Master Card 5: Timeline & Settlement */}
      <Section
        icon={resolveOpsIcon(icons?.timeline, <ScheduleOutlinedIcon />)}
        title={labels.timelineTitle}
        subtitle={labels.timelineSubtitle}
        testId={`${testId}-timeline`}
      >
        {renderFields([
          { key: "paymentDate", label: "Payment date", value: when(data.paymentDate), fallbackIcon: <EventAvailableOutlinedIcon /> },
          { key: "capturedAt", label: "Captured at", value: when(data.capturedAt), fallbackIcon: <VerifiedUserOutlinedIcon /> },
          { key: "settlementStatus", label: "Settlement status", value: data.settlementStatus, fallbackIcon: <AccountBalanceOutlinedIcon /> },
          { key: "settlementId", label: "Settlement ID", value: data.settlementId, fallbackIcon: <TagOutlinedIcon /> },
          { key: "settledAt", label: "Settled at", value: when(data.settledAt), fallbackIcon: <EventAvailableOutlinedIcon /> },
          { key: "orderCreatedAt", label: "Order created", value: when(data.orderCreatedAt), fallbackIcon: <ScheduleOutlinedIcon /> },
          ...(data.orderExpiresAt ? [{ key: "orderExpiresAt" as const, label: "Order expires", value: when(data.orderExpiresAt), fallbackIcon: <ScheduleOutlinedIcon /> }] : []),
        ])}
      </Section>

      {/* Master Card 6: Provider References */}
      {references.length > 0 && (
        <Section
          icon={resolveOpsIcon(icons?.references, <ConfirmationNumberOutlinedIcon />)}
          title={labels.referencesTitle}
          subtitle={labels.referencesSubtitle}
          testId={`${testId}-references`}
        >
          {renderFields(references)}
        </Section>
      )}

      {/* Master Card 7: Payment Error (when present) */}
      {(data.errorCode || data.errorDescription || data.errorSource || data.errorReason) && (
        <Section
          icon={resolveOpsIcon(icons?.error, <ErrorOutlineOutlinedIcon />)}
          title={labels.errorTitle}
          subtitle={labels.errorSubtitle}
          testId={`${testId}-error`}
        >
          {renderFields([
            { key: "error", label: "Code", value: data.errorCode, fallbackIcon: <ErrorOutlineOutlinedIcon /> },
            { key: "error", label: "Description", value: data.errorDescription, fallbackIcon: <NotesOutlinedIcon /> },
            { key: "source", label: "Source", value: data.errorSource, fallbackIcon: <SourceOutlinedIcon /> },
            { key: "error", label: "Reason", value: data.errorReason, fallbackIcon: <ErrorOutlineOutlinedIcon /> },
          ])}
        </Section>
      )}

      {/* Master Card 8: Gateway Metadata */}
      {(parsedMetadata != null || data.payerIpAddress || data.payerUserAgent) && (
        <Section
          icon={resolveOpsIcon(icons?.metadata, <DataObjectOutlinedIcon />)}
          title={labels.metadataTitle}
          subtitle={labels.metadataSubtitle}
          testId={`${testId}-metadata`}
        >
          {(data.payerIpAddress || data.payerUserAgent) && renderFields([
            { key: "payerIpAddress", label: "Payer IP address", value: data.payerIpAddress, fallbackIcon: <LanguageOutlinedIcon /> },
            { key: "payerUserAgent", label: "User agent", value: data.payerUserAgent, fallbackIcon: <DevicesOutlinedIcon /> },
          ])}
          {parsedMetadata != null && (
            <div className={(data.payerIpAddress || data.payerUserAgent) ? paymentStyles.metadata : undefined}>
              <TableAsJson data={parsedMetadata} title="" subtitle="" card={false} showCopyButton />
            </div>
          )}
        </Section>
      )}

      {/* Master Card 9: Internal Notes */}
      {data.notes && (
        <Section
          icon={resolveOpsIcon(icons?.notes, <NotesOutlinedIcon />)}
          title={labels.notesTitle}
          subtitle={labels.notesSubtitle}
          testId={`${testId}-notes`}
        >
          <div className={styles.notesCard}>
            <p className={styles.notes}>{data.notes}</p>
          </div>
        </Section>
      )}

      {/* Master Card 10: Audit Trail */}
      <AuditTrailCard
        createdBy={auditActor(data.createdByUser ?? data.createdUser)}
        createdAt={data.createdAt}
        modifiedBy={auditActor(data.modifiedByUser ?? data.modifiedUser)}
        modifiedAt={data.updatedAt}
        icon={resolveOpsIcon(icons?.audit, <HistoryOutlinedIcon />)}
        labels={{ ...labels.audit, locale }}
        testId={`${testId}-audit`}
      />
    </article>
  );
}
