import type { ViewPaymentData } from "@simplishelf/opscards";
import { tableSamples } from "../../Grid/entityGridData";

export const sampleViewPaymentRecord: ViewPaymentData = {
  ...(tableSamples.payments[6] as ViewPaymentData),
  shippingAddress: {
    streetAddress: "1100 Congress Avenue",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
  },
};

export const sampleViewRefundRecord: ViewPaymentData = {
  ...(tableSamples.payments[9] as ViewPaymentData),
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
