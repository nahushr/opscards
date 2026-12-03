import type { ViewPaymentData } from "@simplishelf/opscards";
import { mockPaymentService } from "../../../services";

const payments = mockPaymentService.getAllRowsSnapshot();
const primaryPayment = payments[6] ?? payments[0];
const refundPayment = payments[9] ?? payments[1] ?? payments[0];

if (!primaryPayment || !refundPayment) {
  throw new Error("mockPaymentService returned insufficient payment records.");
}

export const sampleViewPaymentRecord: ViewPaymentData = {
  ...(primaryPayment as ViewPaymentData),
  shippingAddress: {
    streetAddress: "1100 Congress Avenue",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
  },
};

export const sampleViewRefundRecord: ViewPaymentData = {
  ...(refundPayment as ViewPaymentData),
  paymentType: "PARTIAL_REFUND",
  isRefund: true,
  shippingAddress: {
    streetAddress: "200 West Madison Street",
    city: "Chicago",
    state: "IL",
    postalCode: "60606",
    country: "United States",
  },
};
