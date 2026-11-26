import { GridLogicOperator } from "@mui/x-data-grid";
import { tableSamples } from "../components/Tables/data";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

/** UI PurchaseOrderGrid column -> database schema column mapping */
export const PURCHASE_ORDER_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  purchaseOrderDetails: { dbColumn: "purchase_orders.po_number", recordPaths: ["purchaseOrderNumber", "vendorName", "purchaseOrderStatus"] },
  purchaseOrderStatus: { dbColumn: "purchase_orders.status", recordPaths: ["purchaseOrderStatus"] },
  priority: { dbColumn: "purchase_orders.priority", recordPaths: ["priority"] },
  address: { dbColumn: "addresses.city", recordPaths: ["orderSummary.address.city", "orderSummary.address.state"] },
  assignmentAndAudit: { dbColumn: "leads.email", recordPaths: ["lead.email", "createdByUser.email"] },
};

export const mockPurchaseOrderService = createMockEntityGridService({
  entityName: "purchase-orders",
  initialRows: tableSamples.purchaseOrders as any[],
  columnDbMap: PURCHASE_ORDER_COLUMN_TO_DB_MAP,
  initialViews: [
    {
      id: "pending-approval",
      name: "Pending Approval",
      filterModel: {
        items: [{ id: "po-status", field: "purchaseOrderStatus", operator: "contains", value: "Pending" }],
        logicOperator: GridLogicOperator.And,
      },
    },
    {
      id: "approved",
      name: "Approved",
      filterModel: {
        items: [{ id: "po-approved", field: "purchaseOrderStatus", operator: "equals", value: "Approved" }],
        logicOperator: GridLogicOperator.And,
      },
    },
    {
      id: "high-priority",
      name: "High Priority",
      filterModel: {
        items: [{ id: "po-priority", field: "priority", operator: "equals", value: "High" }],
        logicOperator: GridLogicOperator.And,
      },
    },
  ],
});
