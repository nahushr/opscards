import type { GridPaymentCustomerSourceCellProps } from "@simplishelf/opscards";

export const sampleCustomerSourceData = {
  entityType: "STOREFRONT_ORDER",
  entityId: 1042,
  orderNumber: "ORD-2026-1042",
  invoiceId: "INV-1042-001",
  description: "Storefront checkout for Sofia Bennett",
  customerName: "Sofia Bennett",
  customerEmail: "sofia.bennett@example.com",
  customerPhone: "+1 (512) 555-0110",
  billingAddress: {
    streetAddress: "400 Market Street, Suite 400",
    city: "San Francisco",
    state: "CA",
    postalCode: "94105",
    country: "United States",
  },
};

export const gridPaymentCustomerSourceCellProps: GridPaymentCustomerSourceCellProps = {
  data: sampleCustomerSourceData,
  card: true,
  testId: "grid-payment-customer-source-cell-example",
};
