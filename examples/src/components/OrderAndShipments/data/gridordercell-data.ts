import type { GridOrderCellProps } from "@simplishelf/opscards";

export const sampleGridOrder = {
  orderNumber: "ORD-2026-202600",
  orderDate: "2026-09-01T10:00:00Z",
  storefrontName: "Apex Retail US",
  channel: "Shopify Web Storefront",
  website: "apexretailus.com",
  customerName: "Sofia Bennett",
  customerEmail: "sofia.bennett@example.com",
  customerPhone: "+1 (512) 555-0110",
  customerPhoneCountryCode: "US",
};

export const gridOrderCellProps: GridOrderCellProps = {
  data: sampleGridOrder,
  card: true,
  testId: "grid-order-cell-example",
};
