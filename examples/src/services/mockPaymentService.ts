import { GridLogicOperator } from "@mui/x-data-grid";
import serverPaymentsData from "../data/serverPayments500.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

/** UI PaymentsGrid column -> database schema column mapping */
export const PAYMENT_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  paymentDetails: { dbColumn: "payments.payment_gateway", recordPaths: ["paymentGateway", "paymentStatus", "paymentMethod", "invoiceId"] },
  paymentStatus: { dbColumn: "payments.payment_status", recordPaths: ["paymentStatus"] },
  paymentGateway: { dbColumn: "payments.payment_gateway", recordPaths: ["paymentGateway"] },
  amountPaid: { dbColumn: "payments.amount_paid", recordPaths: ["amountPaid"], type: "number" },
  refundCount: { dbColumn: "payments.refund_count", recordPaths: ["refundCount"], type: "number" },
  customerSource: { dbColumn: "customers.email", recordPaths: ["customerEmail", "customerName", "invoiceId"] },
  createdBy: { dbColumn: "users.email", recordPaths: ["createdByUser.email", "createdUser"] },
};

export const mockPaymentService = createMockEntityGridService({
  entityName: "payments",
  initialRows: serverPaymentsData as any[],
  columnDbMap: PAYMENT_COLUMN_TO_DB_MAP,
  initialViews: [
    {
      id: "captured",
      name: "Captured",
      filterModel: {
        items: [{ id: "payment-status", field: "paymentStatus", operator: "equals", value: "CAPTURED" }],
        logicOperator: GridLogicOperator.And,
      },
    },
    {
      id: "pending",
      name: "Pending",
      filterModel: {
        items: [{ id: "payment-pending", field: "paymentStatus", operator: "equals", value: "PENDING" }],
        logicOperator: GridLogicOperator.And,
      },
    },
    {
      id: "high-value",
      name: "High Value (> $300)",
      filterModel: {
        items: [{ id: "payment-val", field: "amountPaid", operator: "greaterThan", value: 300 }],
        logicOperator: GridLogicOperator.And,
      },
    },
    {
      id: "refund-activity",
      name: "Refund activity",
      filterModel: {
        items: [{ id: "payment-refunds", field: "refundCount", operator: "greaterThan", value: 0 }],
        logicOperator: GridLogicOperator.And,
      },
    },
  ],
});
