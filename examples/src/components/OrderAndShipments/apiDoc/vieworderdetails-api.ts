import type { ComponentDoc } from "../../../types";

export const viewOrderDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-order-details",
  name: "ViewOrderDetails",
  description: "Full-width read-only storefront order view with a ProductGrid limited to the order's products, customer destination, expandable fulfillment shipment cards, shared financial summary, and Record activity.",
  tags: ["Orders", "Checkout", "Details", "Storefront", "AuditTrail"],
  props: [
    { name: "data", type: "ViewOrderData", required: true, description: "Customer order specs, shipping destination, ordered product lines, shipment tracking, reconciled financial values, payment summary, and audit history." },
    { name: "labels", type: "Partial<ViewOrderLabels>", required: false, description: "Optional overrides for master card titles, field captions, and audit copy (English defaults built in)." },
    { name: "icons", type: "ViewOrderDetailsIcons", required: false, description: "Prop-driven icons for order details fields (order ID, client, storefront, currency, and placed date) and the customer, items, shipments, financials, payment, notes, and audit sections." },
    { name: "productGrid", type: "ViewOrderProductGridOptions", required: false, description: "Presentation options for the embedded ProductGrid. Its rows always come from this order's line items." },
    { name: "shipmentLabels", type: "Partial<FulfillmentShipmentCardLabels>", required: false, description: "Optional label overrides for the expandable read-only shipment cards, matching ViewPurchaseOrderDetails." },
    { name: "financialsAction / financialsActionDetail", type: "ReactNode", required: false, description: "Optional host-owned action and supporting copy rendered by the shared OrderSummaryCard." },
    { name: "financialsCard", type: "boolean", required: false, description: "Controls whether the shared financial summary renders its own bordered card. Defaults to false." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` forwarded to root (`data-testid`/`data-test-id`)." },
  ],
  dataSchema: {
    name: "ViewOrderDetailsProps",
    description: "Read-only storefront customer order view schema and optional label overrides.",
    typescriptInterface: `export interface ViewOrderDetailsProps extends OpsBaseComponentProps {
  data: ViewOrderData;
  labels?: Partial<ViewOrderLabels>;
  icons?: ViewOrderDetailsIcons;
  productGrid?: ViewOrderProductGridOptions;
  shipmentLabels?: Partial<FulfillmentShipmentCardLabels>;
  financialsAction?: ReactNode;
  financialsActionDetail?: ReactNode;
  financialsCard?: boolean;
}`,
    fields: [
      { name: "data", type: "ViewOrderData", required: true, description: "Storefront order details, ProductGrid line items, fulfillment tracking, reconciled financial values, and audit info." },
      { name: "productGrid", type: "ViewOrderProductGridOptions", required: false, description: "Presentation configuration for the embedded ProductGrid. Rows are derived from order lines." },
      { name: "shipmentLabels", type: "Partial<FulfillmentShipmentCardLabels>", required: false, description: "Optional labels for the shared fulfillment shipment cards." },
      { name: "financialsCard", type: "boolean", required: false, description: "Controls the shared OrderSummaryCard card surface. Defaults to false." },
      { name: "icons", type: "ViewOrderDetailsIcons", required: false, description: "Optional card header and order field label icons, including order ID, client, storefront, currency, placed date, and payment." },
    ],
  },
};
