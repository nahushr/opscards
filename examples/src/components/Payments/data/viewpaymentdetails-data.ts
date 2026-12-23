import type { ViewPaymentData, ViewPaymentDetailsProps } from "@simplishelf/opscards";
import { mockPaymentService } from "../../../mockservices";

const payments = mockPaymentService.getAllRowsSnapshot();
const primaryPayment = payments[6] ?? payments[0];
const refundPayment = payments[9] ?? payments[1] ?? payments[0];

if (!primaryPayment || !refundPayment) {
  throw new Error("mockPaymentService returned insufficient payment records.");
}

export const sampleViewPaymentRecord: ViewPaymentData = {
  ...(primaryPayment as ViewPaymentData),
  description: "Captured purchase order settlement for Q4 apparel replenishment",
  entityType: "Order",
  entityId: "ORD-2026-8412",
  paymentType: "CAPTURE",
  paymentGateway: "PayPal",
  paymentMethod: "Card",
  paymentStatus: "Captured",
  currency: "USD",
  isTestPayment: false,
  customerName: "Elena Rostova",
  customerEmail: "elena.rostova@simplishelf.com",
  customerPhone: "+1 (512) 555-0184",
  orderAmount: 13482.0,
  productsSubtotal: 12450.0,
  totalDiscount: 620.0,
  packagingFee: 145.0,
  shippingFee: 480.0,
  insuranceFee: 42.0,
  subtotalBeforeTax: 12497.0,
  taxAmount: 985.0,
  amountPaid: 13482.0,
  cardNetwork: "Visa",
  cardLast4: "4242",
  cardType: "Credit",
  cardIssuer: "Chase Bank USA",
  cardInternational: false,
  invoiceId: "INV-2026-08412",
  paypalOrderId: "PAYPAL-ORD-9948102A",
  paypalCaptureId: "CAP-88271045K",
  settlementStatus: "Settled",
  settlementId: "STL-2026-99412",
  paymentDate: "2026-12-15T14:22:00.000Z",
  capturedAt: "2026-12-15T14:22:12.000Z",
  settledAt: "2026-12-16T08:15:00.000Z",
  orderCreatedAt: "2026-12-15T14:19:45.000Z",
  payerIpAddress: "198.51.100.42",
  payerUserAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0.0.0",
  paymentMetadata: {
    avsResult: "Y",
    cvvResult: "M",
    threeDSecure: "authenticated",
    riskScore: 8,
    fulfillmentCenter: "Austin Distribution Center #01",
  },
  notes: "Verified billing address and 3DS authentication. Cleared for multi-shipment dispatch.",
  billingAddress: {
    streetAddress: "1100 Congress Avenue",
    streetAddress2: "Suite 400",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
  },
  shippingAddress: {
    streetAddress: "1100 Congress Avenue",
    streetAddress2: "Receiving Dock B",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
  },
  createdByUser: { name: "Sofia Bennett", email: "sofia.bennett@simplishelf.com" },
  createdAt: "2026-12-15T14:19:45.000Z",
  modifiedByUser: { name: "Marcus Vance", email: "marcus.vance@simplishelf.com" },
  updatedAt: "2026-12-16T08:15:00.000Z",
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

export const viewPaymentDetailsProps: ViewPaymentDetailsProps = {
  data: sampleViewPaymentRecord,
  icons: {
    payment: "payment",
    customer: "person",
    financials: "financials",
    refund: "receipt",
    method: "payment",
    timeline: "calendar",
    references: "receipt",
    metadata: "code",
    notes: "notes",
    audit: "history",
  },
  testId: "view-payment-details-example",
};
