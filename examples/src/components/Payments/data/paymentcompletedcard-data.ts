import { toast, type PaymentCompletedCardProps, type PaymentCompletedReceipt } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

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

export const paymentCompletedCardProps: PaymentCompletedCardProps = {
  receipt: samplePaymentCompletedReceipt,
  referenceLabel: "Purchase Order",
  referenceValue: "PO-1002",
  title: "Payment Completed",
  doneLabel: "Done",
  onDone: () => {
    logToShowcaseConsole(samplePaymentCompletedReceipt, "[PaymentCompletedCard] onDone");
    toast.success("Receipt acknowledged.");
  },
  showDoneButton: true,
  locale: "en-US",
  disabledBgCard: false,
  testId: "payment-completed-card-example",
};
