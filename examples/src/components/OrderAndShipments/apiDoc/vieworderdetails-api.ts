import type { ComponentDoc } from "../../../types";

export const viewOrderDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-order-details",
  name: "ViewOrderDetails",
  description: "Full-width read-only storefront order view with defaultable labels, customer destination card, items table, shipments, financial & wallet summary, and Record activity.",
  tags: ["Orders", "Checkout", "Details", "Storefront", "AuditTrail"],
  props: [
    { name: "data", type: "ViewOrderData", required: true, description: "Customer order specs, shipping destination, ordered lines, shipment tracking, payment summary, and audit history." },
    { name: "labels", type: "Partial<ViewOrderLabels>", required: false, description: "Optional overrides for master card titles, field captions, and audit copy (English defaults built in)." },
    { name: "icons", type: "ViewOrderDetailsIcons", required: false, description: "Prop-driven icons for order, customer, items, shipments, financials, notes, and audit cards." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` forwarded to root (`data-testid`/`data-test-id`)." },
  ],
  dataSchema: {
    name: "ViewOrderDetailsProps",
    description: "Read-only storefront customer order view schema and optional label overrides.",
    typescriptInterface: `export interface ViewOrderDetailsProps extends OpsBaseComponentProps {
  data: ViewOrderData;
  labels?: Partial<ViewOrderLabels>;
  icons?: ViewOrderDetailsIcons;
}`,
    fields: [
      { name: "data", type: "ViewOrderData", required: true, description: "Storefront order details, line items, fulfillment tracking, and audit info." },
      { name: "icons", type: "ViewOrderDetailsIcons", required: false, description: "Optional card header icons." },
    ],
  },
};
