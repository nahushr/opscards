import type { GridPaymentDetailsCellProps } from "@simplishelf/opscards";

export const samplePaymentDetailsData = {
  paymentStatus: "CAPTURED",
  paymentGateway: "Stripe",
  currency: "USD",
  orderAmount: 425.0,
  amountPaid: 425.0,
  amountRefunded: 0,
  fee: 12.33,
  tax: 2.22,
  settlementId: "set_5089",
  cardNetwork: "Visa",
  cardLast4: "4242",
  cardIssuer: "Chase",
  cardType: "credit",
  stripePaymentIntentId: "pi_3MtwxX2eZvKYlo2C19m8Jf9",
  paymentDate: "2026-11-20T10:30:00Z",
  payerIpAddress: "192.0.2.42",
  paymentMetadata: {
    gateway: "STRIPE",
    providerReference: "pi_3MtwxX2eZvKYlo2C19m8Jf9",
    chargeId: "ch_3MtwxX2eZvKYlo2C19m8Jf9",
    customer: "cus_Nfs0Z28xW1",
    receiptUrl: "https://pay.stripe.com/receipts/acct_123/ch_123/rcpt_123",
  },
};

export const gridPaymentDetailsCellProps: GridPaymentDetailsCellProps = {
  data: samplePaymentDetailsData,
  card: true,
  testId: "grid-payment-details-cell-example",
};
