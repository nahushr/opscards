import type { SuperDataGridView } from "@simplishelf/opscards";
import serverPaymentsData from "../data/serverPayments500.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

/** UI PaymentsGrid column -> database schema column mapping */
export const PAYMENT_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  paymentId: { dbColumn: "payments.payment_id", recordPaths: ["paymentId"], type: "number" },
  paymentType: { dbColumn: "payments.payment_type", recordPaths: ["paymentType"] },
  isRefund: { dbColumn: "payments.is_refund", recordPaths: ["isRefund"], type: "boolean" },
  paymentDetails: { dbColumn: "payments.payment_gateway", recordPaths: ["paymentGateway", "paymentStatus", "paymentMethod", "invoiceId"] },
  paymentStatus: { dbColumn: "payments.payment_status", recordPaths: ["paymentStatus"] },
  settlementStatus: { dbColumn: "payments.settlement_status", recordPaths: ["settlementStatus"] },
  refundStatus: { dbColumn: "payments.refund_status", recordPaths: ["refundStatus"] },
  paymentGateway: { dbColumn: "payments.payment_gateway", recordPaths: ["paymentGateway"] },
  paymentMethod: { dbColumn: "payments.payment_method", recordPaths: ["paymentMethod"] },
  cardNetwork: { dbColumn: "payments.card_network", recordPaths: ["cardNetwork"] },
  amountPaid: { dbColumn: "payments.amount_paid", recordPaths: ["amountPaid"], type: "number" },
  amountRefunded: { dbColumn: "payments.amount_refunded", recordPaths: ["amountRefunded"], type: "number" },
  refundCount: { dbColumn: "payments.refund_count", recordPaths: ["refundCount"], type: "number" },
  invoiceId: { dbColumn: "payments.invoice_id", recordPaths: ["invoiceId"] },
  customerName: { dbColumn: "customers.full_name", recordPaths: ["customerName"] },
  customerEmail: { dbColumn: "customers.email", recordPaths: ["customerEmail"] },
  customerSource: { dbColumn: "customers.email", recordPaths: ["customerEmail", "customerName", "invoiceId"] },
  createdBy: { dbColumn: "users.email", recordPaths: ["createdByUser.email", "createdUser"] },
  paymentDate: { dbColumn: "payments.payment_date", recordPaths: ["paymentDate", "createdAt"], type: "date" },
};

const enrichedPayments = (serverPaymentsData as Array<Record<string, any>>).map((row, idx) => {
  const orderAmt = Number(row.orderAmount ?? 120);
  const discount = Number((orderAmt * 0.08).toFixed(2));
  const pkgFee = 4.5;
  const shipFee = 12.0;
  const insFee = idx % 2 === 0 ? 6.5 : 0;
  const tax = Number((orderAmt * 0.075).toFixed(2));
  const subBeforeTax = Number((orderAmt - discount + pkgFee + shipFee + insFee).toFixed(2));
  const isRefundRow = row.isRefund === true || idx % 5 === 4;
  const gateway = String(row.paymentGateway ?? (idx % 2 === 0 ? "PAYPAL" : "STRIPE"));
  const cardNet = idx % 3 === 0 ? "Visa" : idx % 3 === 1 ? "Mastercard" : "Amex";
  const last4 = String(4242 + (idx % 89)).slice(-4);

  return {
    ...row,
    paymentType: isRefundRow ? (idx % 10 === 9 ? "PARTIAL_REFUND" : "REFUND") : row.paymentType ?? "CAPTURE",
    isRefund: isRefundRow,
    refundId: isRefundRow ? `RF-${row.paymentId}` : row.refundId,
    refundStatus: isRefundRow ? "PROCESSED" : row.refundStatus,
    refundCount: isRefundRow ? Math.max(1, Number(row.refundCount ?? 1)) : Number(row.refundCount ?? 0),
    amountRefunded: isRefundRow ? Number(row.amountRefunded || Number((orderAmt * (idx % 10 === 9 ? 0.5 : 1)).toFixed(2))) : Number(row.amountRefunded ?? 0),
    lastRefundAt: isRefundRow ? row.updatedAt ?? row.paymentDate : row.lastRefundAt,
    productsSubtotal: orderAmt,
    totalDiscount: discount,
    packagingFee: pkgFee,
    shippingFee: shipFee,
    insuranceFee: insFee,
    subtotalBeforeTax: subBeforeTax,
    taxAmount: tax,
    cardNetwork: row.cardNetwork ?? cardNet,
    cardLast4: row.cardLast4 ?? last4,
    cardType: row.cardType ?? "Credit",
    cardIssuer: row.cardIssuer ?? (cardNet === "Visa" ? "Chase Bank USA" : "Citibank N.A."),
    cardInternational: false,
    paypalOrderId: gateway === "PAYPAL" ? row.paypalOrderId ?? `PAYPAL-ORD-${row.paymentId}` : row.paypalOrderId,
    paypalCaptureId: gateway === "PAYPAL" ? row.paypalCaptureId ?? `CAP-${row.paymentId}` : row.paypalCaptureId,
    stripePaymentIntentId: gateway === "STRIPE" ? row.stripePaymentIntentId ?? `pi_${row.paymentId}` : row.stripePaymentIntentId,
    settlementStatus: isRefundRow ? "SETTLED" : row.settlementStatus ?? "SETTLED",
    settlementId: row.settlementId ?? `STL-2026-${row.paymentId}`,
    capturedAt: row.capturedAt ?? row.paymentDate,
    settledAt: row.settledAt ?? row.updatedAt ?? row.paymentDate,
    orderCreatedAt: row.orderCreatedAt ?? row.createdAt,
    shippingAddress: row.shippingAddress ?? row.billingAddress,
    notes: isRefundRow
      ? `Refund processed to ${cardNet} •••• ${last4} for returned shipment.`
      : `Settled via ${gateway} (${cardNet} •••• ${last4}).`,
  };
});

const defaultPaymentViews: SuperDataGridView[] = [
  {
    id: "view-payments-captured-settled",
    name: "Captured & Settled",
    filterModel: {
      items: [
        { field: "paymentStatus", operator: "equals", value: "CAPTURED" },
        { field: "isRefund", operator: "is", value: "false" },
      ],
    },
  },
  {
    id: "view-payments-refunds",
    name: "Refunds & Partial Refunds",
    filterModel: {
      items: [{ field: "isRefund", operator: "is", value: "true" }],
    },
  },
  {
    id: "view-payments-paypal",
    name: "PayPal",
    filterModel: {
      items: [{ field: "paymentGateway", operator: "equals", value: "PAYPAL" }],
    },
  },
  {
    id: "view-payments-stripe",
    name: "Stripe",
    filterModel: {
      items: [{ field: "paymentGateway", operator: "equals", value: "STRIPE" }],
    },
  },
  {
    id: "view-payments-failed",
    name: "Failed / Pending",
    filterModel: {
      items: [{ field: "paymentStatus", operator: "contains", value: "FAIL" }],
    },
  },
];

export const mockPaymentService = createMockEntityGridService({
  entityName: "payments",
  gridType: "payments",
  initialRows: enrichedPayments as any[],
  initialViews: defaultPaymentViews,
  columnDbMap: PAYMENT_COLUMN_TO_DB_MAP,
});
