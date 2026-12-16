import type { PaymentCompletedModalProps, PaymentCompletedReceipt } from "@simplishelf/opscards";

export const samplePaymentCompletedReceipt: PaymentCompletedReceipt = {
  paymentId: "PAY-GPAY-L2YPQ7V3",
  transactionId: "gpay_txn_L2YPQ7V3",
  provider: "Google Pay",
  methodLabel: "Google Pay (Visa •••• 1111)",
  amount: 3097.3,
  currency: "USD",
  status: "CAPTURED",
  processedAt: "2026-12-15T21:55:00.000Z",
};

export const paymentCompletedModalProps: PaymentCompletedModalProps = {
  open: false,
  onClose: () => {},
  receipt: samplePaymentCompletedReceipt,
  referenceLabel: "Purchase Order",
  referenceValue: "PO-1002",
  title: "Payment Completed",
  doneLabel: "Done",
  closeButtonLabel: "Close payment confirmation",
  locale: "en-US",
  maxWidth: "sm",
  testId: "payment-completed-modal-example",
};
