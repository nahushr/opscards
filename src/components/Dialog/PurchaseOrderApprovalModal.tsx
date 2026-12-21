import { useId, useState, type CSSProperties } from "react";
import { OpsModal, type OpsModalCloseReason } from "./OpsModal";
import {
  CompletePaymentCard,
  type CompletePaymentMode,
  type CompletePaymentPartialAmountType,
  type CompletePaymentReceipt,
  type CompletePaymentSubmitData,
  type CompletePaymentType,
  type CompletePaymentCardProps,
} from "../Payments/CompletePaymentCard";
import { type ExpressCheckoutProps } from "../Payments/ExpressCheckout";

export type PurchaseOrderPaymentType = CompletePaymentType;
export type PurchaseOrderPaymentMode = CompletePaymentMode;
export type PurchaseOrderPartialAmountType = CompletePaymentPartialAmountType;
export type PurchaseOrderApprovalSubmitData = CompletePaymentSubmitData;
export type PurchaseOrderPaymentReceipt = CompletePaymentReceipt;

export interface PurchaseOrderApprovalModalProps {
  /** Visibility state */
  open: boolean;
  /** Cancel / dismiss callback */
  onClose: () => void;
  /** Target Purchase Order ID */
  purchaseOrderId: number;
  /** Display purchase order number (e.g. PO-1002) */
  purchaseOrderNumber?: string;
  /** Vendor display string or number */
  vendorNumber?: string;
  /** Total order value */
  grandTotal: number;
  /** Remaining balance due */
  pendingAmount: number;
  insuranceFee?: CompletePaymentCardProps["insuranceFee"];
  orderSummaryLines?: CompletePaymentCardProps["orderSummaryLines"];
  insuranceService?: CompletePaymentCardProps["insuranceService"];
  onInsuranceChange?: CompletePaymentCardProps["onInsuranceChange"];
  /** Order currency (default USD) */
  currency?: string;
  /** Customer identity */
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  /** Locale for currency formatting (default en-US) */
  locale?: string;
  /** Loading/processing flag */
  loading?: boolean;
  /** Callback invoked on approval and payment confirmation */
  onApproveAndPay: (data: PurchaseOrderApprovalSubmitData) => void | Promise<void>;
  expressCheckout?: ExpressCheckoutProps;
  onExpressPayment?: CompletePaymentCardProps["onExpressPayment"];
  closeButtonLabel?: string;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

/**
 * Enterprise Purchase Order Payment Modal wrapping CompletePaymentCard.
 */
export function PurchaseOrderApprovalModal({
  open,
  onClose,
  purchaseOrderId,
  purchaseOrderNumber,
  vendorNumber,
  grandTotal,
  pendingAmount,
  insuranceFee,
  orderSummaryLines,
  insuranceService,
  onInsuranceChange,
  currency = "USD",
  customerName,
  customerEmail,
  customerPhone,
  locale = "en-US",
  loading = false,
  onApproveAndPay,
  expressCheckout,
  onExpressPayment,
  closeButtonLabel = "Close approval dialog",
  className = "",
  style,
  testId = "purchase-order-approval-modal",
}: Readonly<PurchaseOrderApprovalModalProps>): JSX.Element {
  const descriptionId = useId();
  const [cardPending, setCardPending] = useState(false);
  const poNumber = purchaseOrderNumber || `PO-${purchaseOrderId}`;

  const handleModalClose = (_event: {}, _reason: OpsModalCloseReason) => {
    if (!loading && !cardPending) {
      onClose();
    }
  };

  const modalSubtitle = customerName
    ? `Vendor: ${vendorNumber || "—"} · Client: ${customerName}`
    : vendorNumber
    ? `Vendor: ${vendorNumber}`
    : undefined;

  return (
    <OpsModal
      open={open}
      onClose={handleModalClose}
      role="dialog"
      title={`Complete Payment · ${poNumber}`}
      subtitle={modalSubtitle}
      closeButtonLabel={closeButtonLabel}
      aria-describedby={descriptionId}
      maxWidth="md"
      fullWidth
      wrapContent
      dataTestId={testId}
      className={className}
      style={style}
    >
      <CompletePaymentCard
        purchaseOrderId={purchaseOrderId}
        purchaseOrderNumber={purchaseOrderNumber}
        vendorNumber={vendorNumber}
        grandTotal={grandTotal}
        pendingAmount={pendingAmount}
        insuranceFee={insuranceFee}
        orderSummaryLines={orderSummaryLines}
        insuranceService={insuranceService}
        onInsuranceChange={onInsuranceChange}
        currency={currency}
        customerName={customerName}
        customerEmail={customerEmail}
        customerPhone={customerPhone}
        locale={locale}
        showHeader={false}
        disabledBgCard
        loading={loading}
        expressCheckout={expressCheckout}
        onExpressPayment={onExpressPayment}
        onPendingChange={setCardPending}
        ariaDescribedBy={descriptionId}
        onApproveAndPay={async (data) => {
          await onApproveAndPay(data);
          onClose();
        }}
        testId={testId}
      />
    </OpsModal>
  );
}

export default PurchaseOrderApprovalModal;
