import { toast, type CompletePaymentCardProps } from "@simplishelf/opscards";
import { googlePayService, paypalService } from "../../../integrations/index";
import { applyMockPromoCode, SAMPLE_SUGGESTED_PROMO_CODES } from "../../../mockservices/mockPromoService";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleSavedCards, sampleSavedPaymentMethodLabels } from "./storefrontsavedpaymentmethodcard-data";

export const completePaymentCardProps: CompletePaymentCardProps = {
  purchaseOrderId: 1002,
  purchaseOrderNumber: "PO-1002",
  vendorNumber: "VEND-8811",
  grandTotal: 3097.3,
  pendingAmount: 3097.3,
  currency: "USD",
  orderSummaryLines: [
    { id: "products-subtotal", label: "Products", icon: "items", value: "$2,850.00" },
    { id: "discount", label: "Discounts", icon: "sell", value: "−$140.00", tone: "discount" },
    { id: "packaging", label: "Packaging", icon: "package", value: "$45.00" },
    { id: "shipping", label: "Shipping", icon: "shipping", value: "$128.50" },
    { id: "sales-tax", label: "Estimated tax", icon: "financials", value: "$213.80" },
  ],
  customerName: "Patagonia Logistics",
  customerEmail: "accounts@patagonia-logistics.example",
  showHeader: true,
  disabledBgCard: false,
  onApplyPromo: applyMockPromoCode,
  suggestedPromoCodes: SAMPLE_SUGGESTED_PROMO_CODES,
  expressCheckout: {
    showGooglePay: true,
    showPaypal: true,
    showRazorpay: false,
    googlePay: googlePayService.getConfiguration(),
    paypal: paypalService.getConfiguration(),
    savedPaymentMethods: sampleSavedCards.slice(0, 5),
    savedPaymentMethodLabels: sampleSavedPaymentMethodLabels,
  },
  onExpressPayment: async (provider, payment) => {
    if (provider === "googlepay") {
      const result = await googlePayService.processPayment(payment);
      logToShowcaseConsole(result, "[CompletePaymentCard] googlepay payment");
      toast.success(`Google Pay captured $${result.amount.toFixed(2)} (${result.transactionId})`);
      return {
        paymentId: result.paymentId,
        transactionId: result.transactionId,
        provider: "Google Pay",
        methodLabel: result.cardSummary ? `Google Pay (${result.cardSummary})` : "Google Pay",
        amount: result.amount,
        currency: result.currency,
        status: result.status,
        processedAt: result.processedAt,
      };
    }
    const result = await paypalService.processPayment(payment);
    logToShowcaseConsole(result, "[CompletePaymentCard] paypal payment");
    toast.success(`PayPal captured $${result.amount.toFixed(2)} (${result.transactionId})`);
    return {
      paymentId: result.captureId,
      transactionId: result.transactionId,
      gatewayOrderId: result.paypalOrderId,
      provider: "PayPal",
      methodLabel: "PayPal Sandbox",
      amount: result.amount,
      currency: result.currency,
      status: result.status,
      processedAt: result.processedAt,
    };
  },
  onApproveAndPay: (data) => {
    logToShowcaseConsole(data, "[CompletePaymentCard] complete payment");
    toast.success(`Payment of $${data.amount.toFixed(2)} recorded for ${data.purchaseOrderNumber}!`);
  },
  testId: "complete-payment-card-example",
};
