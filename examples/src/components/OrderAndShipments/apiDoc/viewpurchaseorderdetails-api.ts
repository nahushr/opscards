import type { ComponentDoc } from "../../../types";

export const viewPurchaseOrderDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-purchase-order-details",
  name: "ViewPurchaseOrderDetails",
  description: "Full-width read-only purchase order view with defaultable labels, PO specs, delivery address, items grid, shipment cards, financial breakdown, lead profile, attachments, payments, and Record activity.",
  tags: ["Orders", "Purchase Orders", "Details", "Procurement", "AuditTrail"],
  props: [
    { name: "data", type: "ViewPurchaseOrderData", required: true, description: "PO specs, delivery address, line items, shipments, financials, lead, attachments, payments, and audit trail." },
    { name: "labels", type: "Partial<ViewPurchaseOrderLabels>", required: false, description: "Optional overrides for master card titles, field captions, lead captions, and audit copy." },
    { name: "icons", type: "ViewPurchaseOrderIcons", required: false, description: "Prop-driven icons for details, terms, delivery, products, shipments, financials, lead, attachments, payments, notes, and audit cards." },
    { name: "productGrid", type: "ViewPurchaseOrderProductGridOptions", required: false, description: "Optional ProductGrid configuration for allocated PO line items." },
    { name: "shipmentLabels", type: "Partial<FulfillmentShipmentCardLabels>", required: false, description: "Optional label overrides for fulfillment shipment cards." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` forwarded to root (`data-testid`/`data-test-id`)." },
  ],
  dataSchema: {
    name: "ViewPurchaseOrderDetailsProps",
    description: "Complete read-only purchase order view payload and icons configuration.",
    typescriptInterface: `export interface ViewPurchaseOrderDetailsProps extends OpsBaseComponentProps {
  data: ViewPurchaseOrderData;
  labels?: Partial<ViewPurchaseOrderLabels>;
  icons?: ViewPurchaseOrderIcons;
  productGrid?: ViewPurchaseOrderProductGridOptions;
  shipmentLabels?: Partial<FulfillmentShipmentCardLabels>;
}`,
    fields: [
      { name: "data", type: "ViewPurchaseOrderData", required: true, description: "Full purchase order hierarchy including approval workflow and financial totals." },
      { name: "icons", type: "ViewPurchaseOrderIcons", required: false, description: "Optional card header icons." },
    ],
  },
};
