import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { sampleOrderSummaryLabels } from "./ordersummarycard-data";

export { tableGridLabels as purchaseOrderGridLabelsConfig } from "../../Tables/data";

export const purchaseOrderResourceDialogLabels = {
  titleTemplate: "Purchase order · {purchaseOrderNumber}",
  tabsAriaLabel: "Purchase order resources",
  productsTab: "Products",
  shipmentsTab: "Shipments",
  financialsTab: "Financials",
  paymentsTab: "Payments",
  attachmentsTab: "Attachments",
  closeButtonLabel: "Close purchase order resources",
  noProducts: "No products are attached to this purchase order.",
  noShipments: "No shipment plans are available for this purchase order.",
  noFinancials: "Financial details are unavailable.",
  noPayments: "No payments are recorded for this purchase order.",
  noAttachments: "No attachments are available for this purchase order.",
  attachmentFallbackName: "Purchase order attachment",
  downloadAttachment: "Download",
  paymentReference: "Reference",
  paymentMethod: "Payment method",
  paymentDate: "Payment date",
  financials: sampleOrderSummaryLabels,
};

export const purchaseOrderResourceShipmentLabels = sampleFulfillmentShipmentLabels;
