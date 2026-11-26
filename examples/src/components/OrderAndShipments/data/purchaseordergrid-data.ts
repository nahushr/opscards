import type { PurchaseOrderResourcesDialogOptions } from "@simplishelf/opscards";
import { tableGridLabels, tableSamples } from "../../Tables/data";
import {
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductRows,
} from "../../Tables/pickupLocationInventoryGridOptions";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { sampleOrderSummaryLabels } from "./ordersummarycard-data";

export const purchaseOrderGridLabelsConfig = tableGridLabels;
export const samplePurchaseOrderGridPreviewRows = tableSamples.purchaseOrders;

export const purchaseOrderResourceDialogOptions: PurchaseOrderResourcesDialogOptions = {
  labels: {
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
  },
  shipmentLabels: sampleFulfillmentShipmentLabels,
  productGrid: {
    rows: pickupLocationInventoryProductRows,
    ...pickupLocationInventoryProductGridOptions,
  },
  paymentGrid: {
    rows: tableSamples.payments,
  },
  maxWidth: "xl",
};
