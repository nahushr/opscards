import type { CSSProperties } from "react";
import { OpsModal, OpsModalActions, OpsModalContent, type OpsModalMaxWidth } from "../Dialog/OpsModal";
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

export interface PaymentCompletedModalProps {
  /** Controls modal visibility. */
  open: boolean;
  /** Called when the modal is dismissed or Done is clicked. */
  onClose: () => void;
  /** Captured payment receipt details. */
  receipt: PaymentCompletedReceipt | null;
  /** Optional entity reference label (e.g. "Purchase Order" or "Order"). */
  referenceLabel?: string;
  /** Optional entity reference value (e.g. "PO-1002" or "ORD-2026-101"). */
  referenceValue?: string;
  /** Modal heading (default "Payment Completed"). */
  title?: string;
  /** Optional subtitle below the captured amount. */
  subtitle?: string;
  /** Primary button label (default "Done"). */
  doneLabel?: string;
  /** Accessible label for the close icon button. */
  closeButtonLabel?: string;
  /** Locale for currency and timestamp formatting (default "en-US"). */
  locale?: string;
  /** Modal max width (default "sm"). */
  maxWidth?: OpsModalMaxWidth;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

/**
 * Animated payment confirmation modal displaying a checkmark badge,
 * captured amount, payment ID, transaction ID, and method details.
 */
export function PaymentCompletedModal({
  open,
  onClose,
  receipt,
  referenceLabel = "Purchase Order",
  referenceValue,
  title = "Payment Completed",
  subtitle,
  doneLabel = "Done",
  closeButtonLabel = "Close payment confirmation",
  locale = "en-US",
  maxWidth = "sm",
  className,
  style,
  testId = "payment-completed-modal",
}: Readonly<PaymentCompletedModalProps>): JSX.Element | null {
  if (!open || !receipt) return null;

  const formattedAmount = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: receipt.currency || "USD",
  }).format(receipt.amount);

  const resolvedSubtitle =
    subtitle ??
    (referenceValue
      ? `Your payment for ${referenceValue} has been captured.`
      : "Your payment has been captured successfully.");

  return (
    <OpsModal
      open={open}
      onClose={onClose}
      role="dialog"
      maxWidth={maxWidth}
      fullWidth
      closeButtonLabel={closeButtonLabel}
      className={className}
      style={style}
      dataTestId={testId}
    >
      <OpsModalContent>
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
      </OpsModalContent>
      <OpsModalActions>
        <button
          type="button"
          className={dialogStyles.approvalSubmitBtn}
          onClick={onClose}
          data-test-id={`${testId}-done-btn`}
        >
          {doneLabel}
        </button>
      </OpsModalActions>
    </OpsModal>
  );
}

export default PaymentCompletedModal;
