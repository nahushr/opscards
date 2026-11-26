import { GridLogicOperator } from "@mui/x-data-grid";
import serverOrdersData from "../data/serverOrders500.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

/** UI OrderGrid column -> database schema column mapping */
export const ORDER_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  order: { dbColumn: "storefront_orders.order_number", recordPaths: ["orderNumber", "orderStatus", "customerName", "customerEmail"] },
  orderStatus: { dbColumn: "storefront_orders.order_status", recordPaths: ["orderStatus"] },
  grandTotal: { dbColumn: "storefront_orders.grand_total", recordPaths: ["grandTotal"], type: "number" },
  shippingAddress: { dbColumn: "addresses.city", recordPaths: ["shippingAddress.city", "shippingAddress.state", "shippingAddress.postalCode"] },
  customerName: { dbColumn: "customers.full_name", recordPaths: ["customerName", "customerEmail"] },
  createdAt: { dbColumn: "storefront_orders.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockOrderService = createMockEntityGridService({
  entityName: "orders",
  initialRows: serverOrdersData as any[],
  columnDbMap: ORDER_COLUMN_TO_DB_MAP,
  initialViews: [
    {
      id: "paid",
      name: "Paid Orders",
      filterModel: {
        items: [{ id: "order-paid", field: "orderStatus", operator: "equals", value: "PAID" }],
        logicOperator: GridLogicOperator.And,
      },
    },
    {
      id: "pending",
      name: "Pending Payment",
      filterModel: {
        items: [{ id: "order-pending", field: "orderStatus", operator: "equals", value: "PENDING_PAYMENT" }],
        logicOperator: GridLogicOperator.And,
      },
    },
    {
      id: "high-value",
      name: "High Value (> $300)",
      filterModel: {
        items: [{ id: "order-amount", field: "grandTotal", operator: "greaterThan", value: 300 }],
        logicOperator: GridLogicOperator.And,
      },
    },
  ],
});
