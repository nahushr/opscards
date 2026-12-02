import serverPaymentsData from "../data/serverPayments500.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

/** UI PaymentsGrid column -> database schema column mapping */
export const PAYMENT_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  paymentId: { dbColumn: "payments.payment_id", recordPaths: ["paymentId"], type: "number" },
  paymentDetails: { dbColumn: "payments.payment_gateway", recordPaths: ["paymentGateway", "paymentStatus", "paymentMethod", "invoiceId"] },
  paymentStatus: { dbColumn: "payments.payment_status", recordPaths: ["paymentStatus"] },
  paymentGateway: { dbColumn: "payments.payment_gateway", recordPaths: ["paymentGateway"] },
  paymentMethod: { dbColumn: "payments.payment_method", recordPaths: ["paymentMethod"] },
  amountPaid: { dbColumn: "payments.amount_paid", recordPaths: ["amountPaid"], type: "number" },
  refundCount: { dbColumn: "payments.refund_count", recordPaths: ["refundCount"], type: "number" },
  invoiceId: { dbColumn: "payments.invoice_id", recordPaths: ["invoiceId"] },
  customerName: { dbColumn: "customers.full_name", recordPaths: ["customerName"] },
  customerEmail: { dbColumn: "customers.email", recordPaths: ["customerEmail"] },
  customerSource: { dbColumn: "customers.email", recordPaths: ["customerEmail", "customerName", "invoiceId"] },
  createdBy: { dbColumn: "users.email", recordPaths: ["createdByUser.email", "createdUser"] },
  paymentDate: { dbColumn: "payments.payment_date", recordPaths: ["paymentDate", "createdAt"], type: "date" },
};

export const mockPaymentService = createMockEntityGridService({
  entityName: "payments",
  gridType: "payments",
  initialRows: serverPaymentsData as any[],
  columnDbMap: PAYMENT_COLUMN_TO_DB_MAP,
});
