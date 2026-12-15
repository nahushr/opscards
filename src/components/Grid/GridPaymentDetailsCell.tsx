import { useMemo, useState } from "react";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import AssignmentReturnOutlinedIcon from "@mui/icons-material/AssignmentReturnOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import DataObjectOutlinedIcon from "@mui/icons-material/DataObjectOutlined";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import PhoneAndroidOutlinedIcon from "@mui/icons-material/PhoneAndroidOutlined";
import { GridChip } from "./GridChip";
import { OpsModal, OpsModalContent } from "../Dialog/OpsModal";
import { TableAsJson } from "./TableAsJson";
import styles from "../../styles/grid.module.scss";

export interface GridPaymentDetailsData {
  paymentId?: string | number | null;
  paymentType?: "PAYMENT" | "REFUND" | "PARTIAL_REFUND" | string | null;
  isRefund?: boolean;
  paymentStatus?: string | null;
  paymentGateway?: string | null;
  isTestPayment?: boolean;

  currency?: string | null;
  orderAmount?: number | string | null;
  amountPaid?: number | string | null;
  amountRefunded?: number | string | null;
  razorpayFee?: number | string | null;
  razorpayTax?: number | string | null;
  fee?: number | string | null;
  tax?: number | string | null;

  refundStatus?: string | null;
  refundCount?: number | null;
  lastRefundId?: string | null;
  lastRefundAt?: string | Date | null;
  settlementStatus?: string | null;
  settlementId?: string | null;
  settledAt?: string | Date | null;

  paymentMethod?: string | null;
  cardNetwork?: string | null;
  cardLast4?: string | null;
  cardType?: string | null;
  cardIssuer?: string | null;
  upiVpa?: string | null;
  upiTransactionId?: string | null;
  bankName?: string | null;
  bankCode?: string | null;
  walletName?: string | null;

  stripePaymentIntentId?: string | null;
  stripeCheckoutSessionId?: string | null;
  razorpayPaymentId?: string | null;
  razorpayOrderId?: string | null;
  paypalCaptureId?: string | null;
  paypalOrderId?: string | null;

  paymentDate?: string | Date | null;
  capturedAt?: string | Date | null;
  createdAt?: string | Date | null;
  referenceNumber?: string | null;

  paymentMetadata?: Record<string, unknown> | null;
  responsePayload?: unknown;
  payerIpAddress?: string | null;
  payerUserAgent?: string | null;
}

export interface GridPaymentDetailsCellProps {
  data?: GridPaymentDetailsData | null;
  value?: unknown;
  row?: unknown;
  className?: string;
  testId?: string;
  card?: boolean;
  withCard?: boolean;
  asCard?: boolean;
}

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;

const textOf = (value: unknown): string => {
  if (typeof value === "string" || typeof value === "number") return String(value).trim();
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString();
  return "";
};

const numberOf = (value: unknown): number | undefined => {
  if (typeof value !== "number" && typeof value !== "string") return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const formatMoney = (amount: number, currency = "USD"): string => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
};

const formatDate = (value: unknown): string => {
  const text = textOf(value);
  if (!text) return "";
  const date = value instanceof Date ? value : new Date(text);
  if (Number.isNaN(date.getTime())) return text;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

export const getStatusColor = (status: string): string => {
  const s = status.toUpperCase().replace(/[\s_-]+/g, "");
  if (["CAPTURED", "COMPLETED", "SETTLED", "PAID", "SUCCESS"].includes(s)) return "#15803d";
  if (["AUTHORIZED", "PROCESSING", "PENDING"].includes(s)) return "#0284c7";
  if (["PARTIALLYREFUNDED", "REFUNDPENDING"].includes(s)) return "#b45309";
  if (["REFUNDED"].includes(s)) return "#be123c";
  if (["FAILED", "EXPIRED", "REJECTED", "DECLINED"].includes(s)) return "#be123c";
  return "#64748b";
};

export const getGatewayTone = (gateway: string): string => {
  const g = gateway.toUpperCase();
  if (g === "STRIPE") return "#635bff";
  if (g === "RAZORPAY") return "#3395ff";
  if (g === "PAYPAL") return "#003087";
  return "#475569";
};

/**
 * GridPaymentDetailsCell
 * Comprehensive payment details cell combining:
 * 1. Visual indicator for Payment vs Refund (Task 9)
 * 2. Payment status, Gateway badge & Environment
 * 3. Financial breakdown (Amounts, Fee, Tax, Settlement)
 * 4. Method / Instrument details (Card, UPI, Bank, Wallet)
 * 5. Provider references & timeline
 * 6. Interactive "Gateway JSON" chip that opens full payload modal (Task 7)
 */
export function GridPaymentDetailsCell({
  data,
  value,
  row,
  className,
  testId = "grid-payment-details-cell",
  card,
  withCard,
  asCard,
}: Readonly<GridPaymentDetailsCellProps>): JSX.Element {
  const isCard = Boolean(card ?? withCard ?? asCard);
  const record = (data ?? asRecord(value) ?? asRecord(row)) as
    | (GridPaymentDetailsData & Record<string, unknown>)
    | undefined;

  const [modalOpen, setModalOpen] = useState(false);

  // Status & Types
  const rawStatus = textOf(record?.paymentStatus) || "CAPTURED";
  const statusUpper = rawStatus.toUpperCase();
  const gateway = textOf(record?.paymentGateway) || "Stripe";
  const isTest = Boolean(record?.isTestPayment);
  const currency = textOf(record?.currency) || "USD";

  // Amounts
  const orderAmount = numberOf(record?.orderAmount) ?? numberOf(record?.orderAmountPaise ? Number(record.orderAmountPaise) / 100 : undefined) ?? 0;
  const amountPaid = numberOf(record?.amountPaid) ?? numberOf(record?.amountPaidPaise ? Number(record.amountPaidPaise) / 100 : undefined) ?? orderAmount;
  const amountRefunded = numberOf(record?.amountRefunded) ?? numberOf(record?.amountRefundedPaise ? Number(record.amountRefundedPaise) / 100 : undefined) ?? 0;
  const fee = numberOf(record?.fee) ?? numberOf(record?.razorpayFee) ?? (record?.razorpayFeePaise ? Number(record.razorpayFeePaise) / 100 : undefined);
  const tax = numberOf(record?.tax) ?? numberOf(record?.razorpayTax) ?? (record?.razorpayTaxPaise ? Number(record.razorpayTaxPaise) / 100 : undefined);

  // Refund detection
  const isExplicitRefund = statusUpper === "REFUNDED" || statusUpper === "PARTIALLY_REFUNDED" || record?.isRefund === true;
  const isPartialRefund = statusUpper === "PARTIALLY_REFUNDED" || (amountRefunded > 0 && amountPaid > 0 && amountRefunded < amountPaid);
  const hasRefund = isExplicitRefund || amountRefunded > 0 || record?.refundStatus != null;

  // Instrument
  const cardNetwork = textOf(record?.cardNetwork);
  const cardLast4 = textOf(record?.cardLast4);
  const cardIssuer = textOf(record?.cardIssuer);
  const cardType = textOf(record?.cardType);
  const upiVpa = textOf(record?.upiVpa);
  const upiTransactionId = textOf(record?.upiTransactionId);
  const bankName = textOf(record?.bankName);
  const bankCode = textOf(record?.bankCode);
  const walletName = textOf(record?.walletName);
  const genericMethod = textOf(record?.paymentMethod);

  const instrumentSummary = useMemo(() => {
    if (cardNetwork || cardLast4) {
      const parts = [cardNetwork, cardLast4 ? `•••• ${cardLast4}` : ""];
      const details = [cardIssuer, cardType ? cardType.toUpperCase() : ""].filter(Boolean).join(" · ");
      return {
        type: "card",
        title: parts.filter(Boolean).join(" "),
        subtitle: details,
      };
    }
    if (upiVpa || upiTransactionId) {
      return {
        type: "upi",
        title: upiVpa || "UPI Payment",
        subtitle: upiTransactionId ? `Ref: ${upiTransactionId}` : "",
      };
    }
    if (bankName || bankCode) {
      return {
        type: "bank",
        title: bankName || "Net Banking",
        subtitle: bankCode ? `Code: ${bankCode}` : "",
      };
    }
    if (walletName) {
      return {
        type: "wallet",
        title: walletName,
        subtitle: "Digital Wallet",
      };
    }
    return {
      type: "generic",
      title: genericMethod || "Payment Instrument",
      subtitle: "",
    };
  }, [cardNetwork, cardLast4, cardIssuer, cardType, upiVpa, upiTransactionId, bankName, bankCode, walletName, genericMethod]);

  // Provider Reference
  const providerRef =
    textOf(record?.stripePaymentIntentId) ||
    textOf(record?.razorpayPaymentId) ||
    textOf(record?.paypalCaptureId) ||
    textOf(record?.stripeCheckoutSessionId) ||
    textOf(record?.razorpayOrderId) ||
    textOf(record?.paypalOrderId) ||
    textOf(record?.referenceNumber) ||
    (record?.paymentId ? `PAY-${record.paymentId}` : "");

  // Settlement & Refund IDs
  const settlementId = textOf(record?.settlementId);
  const settlementStatus = textOf(record?.settlementStatus);
  const lastRefundId = textOf(record?.lastRefundId);
  const refundStatus = textOf(record?.refundStatus);

  // Timeline
  const rawDate = record?.paymentDate ?? record?.capturedAt ?? record?.createdAt;
  const paymentDateFormatted = formatDate(rawDate);

  // Metadata object for modal
  const payloadData = useMemo(() => {
    if (record?.paymentMetadata && typeof record.paymentMetadata === "object") {
      return record.paymentMetadata;
    }
    return {
      paymentId: record?.paymentId,
      gateway,
      paymentStatus: rawStatus,
      currency,
      orderAmount,
      amountPaid,
      amountRefunded,
      instrument: instrumentSummary,
      providerReference: providerRef,
      settlementId: settlementId || undefined,
      settlementStatus: settlementStatus || undefined,
      lastRefundId: lastRefundId || undefined,
      refundStatus: refundStatus || undefined,
      payerIpAddress: record?.payerIpAddress,
      payerUserAgent: record?.payerUserAgent,
      responsePayload: record?.responsePayload,
    };
  }, [record, gateway, rawStatus, currency, orderAmount, amountPaid, amountRefunded, instrumentSummary, providerRef, settlementId, settlementStatus, lastRefundId, refundStatus]);

  return (
    <div
      className={`${styles.gridPaymentDetailsCell} ${
        isCard ? styles.gridPaymentDetailsCard : ""
      } ${hasRefund ? styles.gridPaymentRowRefund : styles.gridPaymentRowPayment} ${className ?? ""}`.trim()}
      data-test-id={testId}
    >
      {/* 1. Top Badges & Type Indicator (Task 9) */}
      <div className={styles.gridPaymentTopRow}>
        <div className={styles.gridPaymentTypeBadgeGroup}>
          {hasRefund ? (
            <span
              className={isPartialRefund ? styles.gridPaymentTypePartialRefund : styles.gridPaymentTypeRefund}
              title={isPartialRefund ? "Partial refund processed" : "Full refund processed"}
            >
              <AssignmentReturnOutlinedIcon aria-hidden="true" />
              <span>{isPartialRefund ? "PARTIAL REFUND" : "REFUND"}</span>
            </span>
          ) : (
            <span className={styles.gridPaymentTypePayment} title="Standard payment capture">
              <CreditCardOutlinedIcon aria-hidden="true" />
              <span>PAYMENT</span>
            </span>
          )}

          <GridChip
            label={rawStatus.replaceAll("_", " ")}
            color={getStatusColor(rawStatus)}
            size="small"
            variant="soft"
            title={`Status: ${rawStatus}`}
          />

          {gateway && (
            <span
              className={styles.gridPaymentGatewayPill}
              style={{ backgroundColor: `${getGatewayTone(gateway)}15`, color: getGatewayTone(gateway), borderColor: `${getGatewayTone(gateway)}35` }}
              title={`Gateway: ${gateway}`}
            >
              {gateway}
            </span>
          )}

          {isTest && (
            <span className={styles.gridPaymentTestBadge} title="Simulated Sandbox / Test Payment">
              TEST
            </span>
          )}
        </div>

        {/* JSON Metadata Chip (Task 7) */}
        <button
          type="button"
          className={styles.gridPaymentJsonChip}
          onClick={(e) => {
            e.stopPropagation();
            setModalOpen(true);
          }}
          title="Open complete gateway payload & metadata JSON modal"
          data-test-id={`${testId}-json-trigger`}
        >
          <DataObjectOutlinedIcon aria-hidden="true" />
          <span>Gateway JSON</span>
        </button>
      </div>

      {/* 2. Financials Breakdown */}
      <div className={styles.gridPaymentAmountsRow}>
        <div className={styles.gridPaymentPrimaryAmountWrap}>
          {hasRefund ? (
            <div className={styles.gridPaymentRefundAmountBlock}>
              <span className={styles.gridPaymentRefundValue}>
                -{formatMoney(amountRefunded || orderAmount, currency)}
              </span>
              <span className={styles.gridPaymentRefundLabel}>
                {isPartialRefund ? `Refunded from ${formatMoney(amountPaid || orderAmount, currency)}` : "Refunded in full"}
              </span>
            </div>
          ) : (
            <div className={styles.gridPaymentPaidAmountBlock}>
              <span className={styles.gridPaymentPaidValue}>
                {formatMoney(amountPaid || orderAmount, currency)}
              </span>
              <span className={styles.gridPaymentPaidLabel}>
                {rawStatus === "CAPTURED" ? "Paid in full" : `Order total: ${formatMoney(orderAmount, currency)}`}
              </span>
            </div>
          )}
        </div>

        {/* Fee, Tax, Settlement Micro-metrics */}
        <div className={styles.gridPaymentMetricsBox}>
          {fee !== undefined && (
            <span className={styles.gridPaymentMetricItem} title={`Processing Fee: ${formatMoney(fee, currency)}`}>
              Fee: <strong>{formatMoney(fee, currency)}</strong>
            </span>
          )}
          {tax !== undefined && (
            <span className={styles.gridPaymentMetricItem} title={`Gateway Tax: ${formatMoney(tax, currency)}`}>
              Tax: <strong>{formatMoney(tax, currency)}</strong>
            </span>
          )}
          {settlementId && (
            <span className={styles.gridPaymentMetricItem} title={`Settlement Reference: ${settlementId}`}>
              Settled: <strong>{settlementId}</strong>
            </span>
          )}
          {lastRefundId && (
            <span className={styles.gridPaymentMetricItem} title={`Refund ID: ${lastRefundId}`}>
              Refund ID: <strong>{lastRefundId}</strong>
            </span>
          )}
        </div>
      </div>

      {/* 3. Instrument & Provider References */}
      <div className={styles.gridPaymentInstrumentRow}>
        <div className={styles.gridPaymentInstrumentMeta}>
          <span className={styles.gridPaymentInstrumentIcon} aria-hidden="true">
            {instrumentSummary.type === "card" ? (
              <CreditCardOutlinedIcon />
            ) : instrumentSummary.type === "upi" ? (
              <PhoneAndroidOutlinedIcon />
            ) : instrumentSummary.type === "bank" ? (
              <AccountBalanceOutlinedIcon />
            ) : (
              <AccountBalanceWalletOutlinedIcon />
            )}
          </span>
          <div className={styles.gridPaymentInstrumentText}>
            <span className={styles.gridPaymentInstrumentTitle}>{instrumentSummary.title}</span>
            {instrumentSummary.subtitle && (
              <span className={styles.gridPaymentInstrumentSubtitle}>{instrumentSummary.subtitle}</span>
            )}
          </div>
        </div>

        {providerRef && (
          <span className={styles.gridPaymentProviderRef} title={`Provider Reference: ${providerRef}`}>
            {providerRef}
          </span>
        )}
      </div>

      {/* 4. Timeline */}
      {paymentDateFormatted && (
        <div className={styles.gridPaymentDateRow}>
          <CalendarMonthOutlinedIcon aria-hidden="true" />
          <span>{paymentDateFormatted}</span>
        </div>
      )}

      {/* 5. Gateway Metadata JSON Modal (Task 7) */}
      {modalOpen && (
        <OpsModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title={`Gateway Metadata & Payload · ${providerRef || "Payment"}`}
          closeButtonLabel="Close"
          maxWidth="md"
        >
          <OpsModalContent>
            <TableAsJson
              data={payloadData}
              title=""
              subtitle=""
              card={false}
              showCopyButton
            />
          </OpsModalContent>
        </OpsModal>
      )}
    </div>
  );
}

export default GridPaymentDetailsCell;
