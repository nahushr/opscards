import serverOrdersData from "../data/serverOrders500.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

/** UI OrderGrid column -> database schema column mapping */
export const ORDER_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  storefrontOrderId: { dbColumn: "storefront_orders.storefront_order_id", recordPaths: ["storefrontOrderId", "id"], type: "number" },
  order: { dbColumn: "storefront_orders.order_number", recordPaths: ["orderNumber", "orderStatus", "customerName", "customerEmail"] },
  orderNumber: { dbColumn: "storefront_orders.order_number", recordPaths: ["orderNumber"] },
  orderStatus: { dbColumn: "storefront_orders.order_status", recordPaths: ["orderStatus"] },
  grandTotal: { dbColumn: "storefront_orders.grand_total", recordPaths: ["grandTotal"], type: "number" },
  shippingAddress: { dbColumn: "addresses.city", recordPaths: ["shippingAddress.city", "shippingAddress.state", "shippingAddress.postalCode"] },
  city: { dbColumn: "addresses.city", recordPaths: ["shippingAddress.city"] },
  state: { dbColumn: "addresses.state", recordPaths: ["shippingAddress.state"] },
  customerName: { dbColumn: "customers.full_name", recordPaths: ["customerName", "customerEmail"] },
  customerEmail: { dbColumn: "customers.email", recordPaths: ["customerEmail"] },
  createdAt: { dbColumn: "storefront_orders.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockOrderService = createMockEntityGridService({
  entityName: "orders",
  gridType: "orders",
  initialRows: serverOrdersData as any[],
  columnDbMap: ORDER_COLUMN_TO_DB_MAP,
});
