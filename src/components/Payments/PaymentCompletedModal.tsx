import type { CSSProperties } from "react";
import { OpsModal, OpsModalActions, OpsModalContent, type OpsModalMaxWidth } from "../Dialog/OpsModal";
import { PaymentCompletedCard, type PaymentCompletedReceipt } from "./PaymentCompletedCard";
import dialogStyles from "../../styles/dialogs.module.scss";

export type { PaymentCompletedReceipt };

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
 * Animated payment confirmation modal wrapping PaymentCompletedCard.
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
        <PaymentCompletedCard
          receipt={receipt}
          referenceLabel={referenceLabel}
          referenceValue={referenceValue}
          title={title}
          subtitle={subtitle}
          locale={locale}
          disabledBgCard
          showDoneButton={false}
          testId={testId}
        />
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
