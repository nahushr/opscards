import type { GridPurchaseOrderCellProps } from "@simplishelf/opscards";

export const sampleGridPurchaseOrder = {
  purchaseOrderNumber: "PO-10291",
  vendor: "Nike Global Supply Chain",
  vendorNumber: "VEND-8842",
  status: "APPROVED",
  priority: "High",
  expectedDelivery: "2026-11-28T12:00:00",
  currency: "USD",
  grandTotal: 13440,
  pendingAmount: 0,
};

export const gridPurchaseOrderCellProps: GridPurchaseOrderCellProps = {
  data: sampleGridPurchaseOrder,
  card: true,
  testId: "grid-purchase-order-cell-example",
};
