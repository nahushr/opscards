import type { CSSProperties } from "react";
import dialogStyles from "../../styles/dialogs.module.scss";

export interface PaymentCompletedReceipt {
  paymentId: string | number;
  transactionId: string;
  gatewayOrderId?: string;
  provider: string;
  methodLabel?: string;
  amount: number;
  currency: string;
  status: string;
  processedAt: string;
}

export interface PaymentCompletedCardProps {
  /** Captured payment receipt details. */
  receipt: PaymentCompletedReceipt | null;
  /** Optional entity reference label (e.g. "Purchase Order" or "Order"). */
  referenceLabel?: string;
  /** Optional entity reference value (e.g. "PO-1002" or "ORD-2026-101"). */
  referenceValue?: string;
  /** Card heading (default "Payment Completed"). */
  title?: string;
  /** Optional subtitle below the captured amount. */
  subtitle?: string;
  /** Primary button label (default "Done"). */
  doneLabel?: string;
  /** Called when the Done button is clicked. */
  onDone?: () => void;
  /** Controls visibility of the footer Done button (defaults to true when onDone is provided). */
  showDoneButton?: boolean;
  /** Locale for currency and timestamp formatting (default "en-US"). */
  locale?: string;
  /** Hides the outer white card background, border, shadow, and padding (e.g. inside a modal). */
  disabledBgCard?: boolean;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

/**
 * Animated payment confirmation card displaying a checkmark badge,
 * captured amount, payment ID, transaction ID, and method details.
 */
export function PaymentCompletedCard({
  receipt,
  referenceLabel = "Purchase Order",
  referenceValue,
  title = "Payment Completed",
  subtitle,
  doneLabel = "Done",
  onDone,
  showDoneButton,
  locale = "en-US",
  disabledBgCard = false,
  className,
  style,
  testId = "payment-completed-card",
}: Readonly<PaymentCompletedCardProps>): JSX.Element | null {
  if (!receipt) return null;

  const formattedAmount = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: receipt.currency || "USD",
  }).format(receipt.amount);

  const resolvedSubtitle =
    subtitle ??
    (referenceValue
      ? `Your payment for ${referenceValue} has been captured.`
      : "Your payment has been captured successfully.");

  const shouldShowDoneButton = showDoneButton ?? Boolean(onDone);

  return (
    <section
      className={className}
      data-testid={testId}
      data-test-id={testId}
      style={{
        width: "100%",
        minWidth: 0,
        borderRadius: disabledBgCard ? 0 : 14,
        border: disabledBgCard ? "none" : "1px solid #dce9df",
        backgroundColor: disabledBgCard ? "transparent" : "#ffffff",
        boxShadow: disabledBgCard ? "none" : "0 1px 3px rgb(28 56 38 / 5%)",
        padding: disabledBgCard ? 0 : 24,
        overflow: "hidden",
        ...style,
      }}
    >
      <div className={dialogStyles.paymentSuccessHero} data-test-id={`${testId}-hero`}>
        <div className={dialogStyles.paymentSuccessCheckCircle} aria-hidden="true">
          <svg className={dialogStyles.paymentSuccessCheckSvg} viewBox="0 0 36 36">
            <path className={dialogStyles.paymentSuccessCheckPath} d="M8 18.5L15 25.5L28 11.5" />
          </svg>
        </div>
        <h3 className={dialogStyles.paymentSuccessTitle}>{title}</h3>
        <div className={dialogStyles.paymentSuccessAmount} data-test-id={`${testId}-amount`}>
          {formattedAmount}{" "}
          <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "#64748b" }}>
            {receipt.currency}
          </span>
        </div>
        <p className={dialogStyles.paymentSuccessSubtitle}>{resolvedSubtitle}</p>
      </div>

      <div className={dialogStyles.paymentSuccessReceiptCard} data-test-id={`${testId}-receipt`}>
        {referenceValue && (
          <div className={dialogStyles.paymentSuccessReceiptRow}>
            <span className={dialogStyles.paymentSuccessReceiptLabel}>{referenceLabel}</span>
            <span className={dialogStyles.paymentSuccessReceiptValue}>{referenceValue}</span>
          </div>
        )}
        <div className={dialogStyles.paymentSuccessReceiptRow}>
          <span className={dialogStyles.paymentSuccessReceiptLabel}>Payment ID</span>
          <span className={dialogStyles.paymentSuccessReceiptValue} data-test-id={`${testId}-payment-id`}>
            {String(receipt.paymentId)}
          </span>
        </div>
        <div className={dialogStyles.paymentSuccessReceiptRow}>
          <span className={dialogStyles.paymentSuccessReceiptLabel}>Transaction ID</span>
          <span className={dialogStyles.paymentSuccessReceiptValue} data-test-id={`${testId}-transaction-id`}>
            {receipt.transactionId}
          </span>
        </div>
        {receipt.gatewayOrderId && (
          <div className={dialogStyles.paymentSuccessReceiptRow}>
            <span className={dialogStyles.paymentSuccessReceiptLabel}>Gateway Order ID</span>
            <span className={dialogStyles.paymentSuccessReceiptValue}>{receipt.gatewayOrderId}</span>
          </div>
        )}
        <div className={dialogStyles.paymentSuccessReceiptRow}>
          <span className={dialogStyles.paymentSuccessReceiptLabel}>Payment Method</span>
          <span className={dialogStyles.paymentSuccessReceiptValue}>
            {receipt.methodLabel ?? receipt.provider}
          </span>
        </div>
        <div className={dialogStyles.paymentSuccessReceiptRow}>
          <span className={dialogStyles.paymentSuccessReceiptLabel}>Status</span>
          <span className={dialogStyles.paymentSuccessReceiptValue} style={{ color: "#15803d" }}>
            {receipt.status}
          </span>
        </div>
        <div className={dialogStyles.paymentSuccessReceiptRow}>
          <span className={dialogStyles.paymentSuccessReceiptLabel}>Processed At</span>
          <span className={dialogStyles.paymentSuccessReceiptValue}>
            {new Date(receipt.processedAt).toLocaleString(locale, {
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>
      </div>

      {shouldShowDoneButton && !disabledBgCard && (
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: 18,
          }}
        >
          <button
            type="button"
            className={dialogStyles.approvalSubmitBtn}
            onClick={onDone}
            data-test-id={`${testId}-done-btn`}
          >
            {doneLabel}
          </button>
        </div>
      )}
    </section>
  );
}

export default PaymentCompletedCard;
