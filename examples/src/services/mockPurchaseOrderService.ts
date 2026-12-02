import serverPurchaseOrdersData from "../data/serverPurchaseOrders.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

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

export const mockPurchaseOrderService = createMockEntityGridService({
  entityName: "purchase-orders",
  gridType: "purchaseOrders",
  initialRows: serverPurchaseOrdersData as any[],
  columnDbMap: PURCHASE_ORDER_COLUMN_TO_DB_MAP,
});
