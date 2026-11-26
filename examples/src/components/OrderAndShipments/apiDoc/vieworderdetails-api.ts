import type { ComponentDoc } from "../../../types";

export const viewOrderDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-order-details",
  name: "ViewOrderDetails",
  description: "Read-only enterprise customer storefront order view with master cards for order specifications, customer contact, delivery destination, ordered items, shipment tracking, payment authorization, and Record activity.",
  tags: ["Orders", "Checkout", "Details", "Storefront", "AuditTrail"],
  props: [
    { name: "data", type: "ViewOrderData", required: true, description: "Customer order specs, shipping destination, ordered lines, shipment tracking, payment summary, and audit history." },
    { name: "labels", type: "ViewOrderLabels", required: true, description: "Master card titles, field captions, and audit copy." },
    { name: "icons", type: "ViewOrderDetailsIcons", required: false, description: "Prop-driven icons for order, customer, items, shipments, financials, notes, and audit cards." },
    { name: "className", type: "string", required: false, description: "Optional root CSS class." },
  ],
  dataSchema: {
    name: "ViewOrderDetailsProps",
    description: "Read-only storefront customer order view schema and icon registry.",
    typescriptInterface: `export interface ViewOrderDetailsProps {
  data: ViewOrderData;
  labels: ViewOrderLabels;
  icons?: ViewOrderDetailsIcons;
  className?: string;
}`,
    fields: [
      { name: "data", type: "ViewOrderData", required: true, description: "Storefront order details, line items, fulfillment tracking, and audit info." },
      { name: "icons", type: "ViewOrderDetailsIcons", required: false, description: "Optional card header icons." },
    ],
  },
};
