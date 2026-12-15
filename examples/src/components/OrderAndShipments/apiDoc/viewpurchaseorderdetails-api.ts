import type { ComponentDoc } from "../../../types";

export const viewPurchaseOrderDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-purchase-order-details",
  name: "ViewPurchaseOrderDetails",
  description: "Full-width read-only purchase order view whose displayed data, labels, and icons are supplied by the host, including PO specs, delivery address, items, shipments, financial breakdown, lead profile, attachments, payments, and record activity.",
  tags: ["Orders", "Purchase Orders", "Details", "Procurement", "AuditTrail"],
  props: [
    { name: "data", type: "ViewPurchaseOrderData", required: true, description: "PO specs, delivery address, line items, shipments, financials, lead, attachments, payments, and audit trail." },
    { name: "labels", type: "ViewPurchaseOrderLabels", required: true, description: "Complete host-provided copy for section headings, field captions, status and priority templates, financial captions, empty values, phone accessibility text, attachments, payments, and audit activity." },
    { name: "icons", type: "ViewPurchaseOrderIcons", required: false, description: "Host-provided icons for each section, purchase-order field, delivery contact method, and lead detail. Omitted icons are not rendered." },
    { name: "productGrid", type: "ViewPurchaseOrderProductGridOptions", required: false, description: "Optional ProductGrid configuration for allocated PO line items." },
    { name: "shipmentLabels", type: "FulfillmentShipmentCardLabels", required: true, description: "Complete host-provided copy for the nested fulfillment shipment cards." },
    { name: "financialsAction", type: "ReactNode", required: false, description: "Optional host-provided action for the financial OrderSummaryCard. No action is rendered by default." },
    { name: "financialsActionDetail", type: "ReactNode", required: false, description: "Optional host-provided supporting copy below the financial action." },
    { name: "financialsCard", type: "boolean", required: false, default: "false", description: "Whether the financial OrderSummaryCard adds its own card surface." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` forwarded to root (`data-testid`/`data-test-id`)." },
  ],
  dataSchema: {
    name: "ViewPurchaseOrderDetailsProps",
    description: "Complete read-only purchase order view payload, required labels, and optional host-supplied icons.",
    typescriptInterface: `export interface ViewPurchaseOrderDetailsProps extends OpsBaseComponentProps {
  data: ViewPurchaseOrderData;
  labels: ViewPurchaseOrderLabels;
  icons?: ViewPurchaseOrderIcons;
  productGrid?: ViewPurchaseOrderProductGridOptions;
  shipmentLabels: FulfillmentShipmentCardLabels;
  financialsAction?: ReactNode;
  financialsActionDetail?: ReactNode;
  financialsCard?: boolean;
}`,
    fields: [
      { name: "data", type: "ViewPurchaseOrderData", required: true, description: "Full purchase order hierarchy including approval workflow and financial totals." },
      { name: "labels", type: "ViewPurchaseOrderLabels", required: true, description: "All visible copy is provided by the host. Missing data uses the supplied empty-value label." },
      { name: "icons", type: "ViewPurchaseOrderIcons", required: false, description: "Host-provided section and field icons. No icon is shown when its prop is omitted." },
      { name: "shipmentLabels", type: "FulfillmentShipmentCardLabels", required: true, description: "Complete labels forwarded to the nested shipment cards." },
      { name: "financialsAction", type: "ReactNode", required: false, description: "Optional action node rendered by the OrderSummaryCard. The host controls its behavior." },
    ],
  },
};
