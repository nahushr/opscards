import serverPurchaseOrdersData from "../data/serverPurchaseOrders.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

function hydratePurchaseOrderRow(raw: Record<string, any>, index: number): Record<string, any> {
  const poId = Number(raw.purchaseOrderId ?? 1001 + index);
  const poNumber = String(raw.purchaseOrderNumber ?? `PO-${poId}`);
  const poStatus = String(raw.purchaseOrderStatus ?? raw.status ?? "").toLowerCase();
  const baseShipments = Array.isArray(raw.shipments) ? raw.shipments : [];

  const isPendingOrRejected =
    poStatus === "draft" || poStatus === "pending approval" || poStatus === "rejected" || poStatus === "cancelled";

  const statusCycle = [
    "DELIVERED",
    "DELIVERED",
    "IN_TRANSIT",
    "AWAITING_COURIER_PICKUP",
    "PROCESSING",
  ] as const;

  const shipments = baseShipments.map((s: Record<string, any>, sIdx: number) => {
    const targetStatus = isPendingOrRejected
      ? "PROCESSING"
      : poStatus === "received"
        ? "DELIVERED"
        : poStatus === "partially received"
          ? sIdx === 0
            ? "DELIVERED"
            : "IN_TRANSIT"
          : statusCycle[(index + sIdx) % statusCycle.length];
    const hasTracking =
      targetStatus === "DELIVERED" ||
      targetStatus === "IN_TRANSIT" ||
      targetStatus === "AWAITING_COURIER_PICKUP" ||
      Boolean(s.selectedCourier);
    return {
      ...s,
      shipmentId: Number(s.shipmentId) || poId * 100 + sIdx + 1,
      status: s.status ?? targetStatus,
      ...(hasTracking && !s.trackingNumber
        ? {
            trackingNumber: `1Z999PO${poId}${sIdx + 1}`,
            trackingUrl: `https://www.ups.com/track?tracknum=1Z999PO${poId}${sIdx + 1}`,
          }
        : {}),
    };
  });

  const allDelivered = shipments.length > 0 && shipments.every((s) => s.status === "DELIVERED");
  const returnShipments =
    Array.isArray(raw.returnShipments) && raw.returnShipments.length > 0
      ? raw.returnShipments
      : allDelivered && index % 4 === 1
        ? [
            {
              returnShipmentId: `RET-${poNumber}-01`,
              status: "In Transit to Vendor",
              trackingNumber: `RET-PO-${poId}`,
              reason: "Damaged outer packaging",
              refundAt: "original",
              refundMethodLabel: "Visa •••• 4242 (Original Payment)",
              refundAmount: 140,
              items: [
                {
                  productId: Number(shipments[0]?.products?.[0]?.product?.productId ?? 1000),
                  title: String(shipments[0]?.products?.[0]?.product?.title ?? "PO Line Item"),
                  variantLabel: "Standard",
                  quantity: 2,
                  unitPrice: 70,
                },
              ],
            },
          ]
        : [];

  return {
    ...raw,
    shipments,
    returnShipments,
  };
}

/** UI PurchaseOrderGrid column -> database schema column mapping */
export const PURCHASE_ORDER_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  purchaseOrderId: { dbColumn: "purchase_orders.purchase_order_id", recordPaths: ["purchaseOrderId"], type: "number" },
  purchaseOrderDetails: { dbColumn: "purchase_orders.po_number", recordPaths: ["purchaseOrderNumber", "vendorName", "vendor", "purchaseOrderStatus"] },
  purchaseOrderNumber: { dbColumn: "purchase_orders.po_number", recordPaths: ["purchaseOrderNumber"] },
  vendorName: { dbColumn: "purchase_orders.vendor_name", recordPaths: ["vendorName", "vendor"] },
  vendorNumber: { dbColumn: "purchase_orders.vendor_number", recordPaths: ["vendorNumber"] },
  purchaseOrderStatus: { dbColumn: "purchase_orders.status", recordPaths: ["purchaseOrderStatus"] },
  priority: { dbColumn: "purchase_orders.priority", recordPaths: ["priority"] },
  grandTotal: { dbColumn: "purchase_orders.grand_total", recordPaths: ["grandTotal"], type: "number" },
  expectedDeliveryDate: { dbColumn: "purchase_orders.expected_delivery_date", recordPaths: ["expectedDeliveryDate"], type: "date" },
  address: { dbColumn: "addresses.city", recordPaths: ["address.city", "orderSummary.address.city", "address.state"] },
  city: { dbColumn: "addresses.city", recordPaths: ["address.city", "orderSummary.address.city"] },
  assignmentAndAudit: { dbColumn: "leads.email", recordPaths: ["lead.email", "assignmentAndAudit.createdBy.email"] },
  createdAt: { dbColumn: "purchase_orders.created_at", recordPaths: ["createdAt", "assignmentAndAudit.createdBy.createdAt"], type: "date" },
};

const hydratedPurchaseOrders = (serverPurchaseOrdersData as Record<string, any>[]).map(hydratePurchaseOrderRow);

export const mockPurchaseOrderService = createMockEntityGridService({
  entityName: "purchase-orders",
  gridType: "purchaseOrders",
  initialRows: hydratedPurchaseOrders,
  columnDbMap: PURCHASE_ORDER_COLUMN_TO_DB_MAP,
});

export function fetchPurchaseOrders(start = 0, end = 5): Record<string, any>[] {
  return hydratedPurchaseOrders.slice(Math.max(0, start), Math.min(hydratedPurchaseOrders.length, end));
}
