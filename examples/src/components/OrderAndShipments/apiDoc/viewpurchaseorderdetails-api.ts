import type { ComponentDoc } from "../../../types";

export const viewPurchaseOrderDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-purchase-order-details",
  name: "ViewPurchaseOrderDetails",
  description: "Read-only enterprise purchase order view with master cards for PO details, destination address, products & items, shipment allocations, financial summary, lead profile, attachments, notes, payments, and Record activity.",
  tags: ["Orders", "Purchase Orders", "Details", "Procurement", "AuditTrail"],
  props: [
    { name: "data", type: "ViewPurchaseOrderData", required: true, description: "PO specs, delivery address, line items, shipments, financials, lead, attachments, payments, and audit trail." },
    { name: "labels", type: "ViewPurchaseOrderLabels", required: true, description: "Master card titles, field captions, lead captions, and audit copy." },
    { name: "icons", type: "ViewPurchaseOrderIcons", required: false, description: "Prop-driven icons for details, terms, delivery, products, shipments, financials, lead, attachments, payments, notes, and audit cards." },
    { name: "productGrid", type: "ViewPurchaseOrderProductGridOptions", required: true, description: "Shared ProductGrid configuration for allocated PO line items." },
    { name: "shipmentLabels", type: "FulfillmentShipmentCardLabels", required: true, description: "Labels for fulfillment shipment cards." },
  ],
  dataSchema: {
    name: "ViewPurchaseOrderDetailsProps",
    description: "Complete read-only purchase order view payload and icons configuration.",
    typescriptInterface: `export interface ViewPurchaseOrderDetailsProps {
  data: ViewPurchaseOrderData;
  labels: ViewPurchaseOrderLabels;
  icons?: ViewPurchaseOrderIcons;
  productGrid: ViewPurchaseOrderProductGridOptions;
  shipmentLabels: FulfillmentShipmentCardLabels;
}`,
    fields: [
      { name: "data", type: "ViewPurchaseOrderData", required: true, description: "Full purchase order hierarchy including approval workflow and financial totals." },
      { name: "icons", type: "ViewPurchaseOrderIcons", required: false, description: "Optional card header icons." },
    ],
  },
};
