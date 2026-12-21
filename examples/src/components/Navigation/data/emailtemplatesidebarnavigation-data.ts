import type { EmailTemplateSidebarNavigationData } from "@simplishelf/opscards";

export const emailTemplateSidebarData: EmailTemplateSidebarNavigationData = {
  groups: [
    {
      id: "outreach",
      label: "Prospecting & outreach",
      templates: [
        { id: "cold_outreach", label: "Cold outreach" },
        { id: "follow_up_intro", label: "Follow-up introduction" },
        { id: "wholesale_catalog", label: "Wholesale catalog invite" },
      ],
    },
    {
      id: "sharing",
      label: "Sharing",
      templates: [
        { id: "share_product_details", label: "Share product details" },
        { id: "share_purchase_order_details", label: "Share purchase order details" },
        { id: "share_shipment_details", label: "Share shipment details" },
        { id: "share_inventory_snapshot", label: "Share inventory snapshot" },
      ],
    },
    {
      id: "orders",
      label: "Orders & fulfillment",
      templates: [
        { id: "purchase_order_confirmation", label: "Purchase order confirmation" },
        { id: "order_receipt", label: "Order receipt" },
        { id: "shipment_dispatched", label: "Shipment dispatched" },
        { id: "delivery_confirmation", label: "Delivery confirmation" },
        { id: "return_label", label: "Return label" },
      ],
    },
    {
      id: "billing",
      label: "Billing & claims",
      templates: [
        { id: "invoice_ready", label: "Invoice ready" },
        { id: "payment_received", label: "Payment received" },
        { id: "insurance_claim_opened", label: "Insurance claim opened" },
      ],
    },
    {
      id: "account",
      label: "Account & imports",
      templates: [
        { id: "forgot_password", label: "Forgot password" },
        { id: "welcome_user", label: "Welcome user" },
        { id: "csv_import_summary", label: "CSV import summary" },
      ],
    },
  ],
};

export const emailTemplatePreviews: Record<string, { subject: string; preview: string; variables: string[] }> = {
  cold_outreach: {
    subject: "Quick introduction from SimpliShelf Operations",
    preview: "Hi {{first_name}}, we noticed your team manages multi-warehouse fulfillment and wanted to share how OpsCards streamlines PO approvals and carrier selection.",
    variables: ["{{first_name}}", "{{company_name}}"],
  },
  order_receipt: {
    subject: "Your order #{{order_number}} receipt",
    preview: "Thank you for your order! Your payment of {{grand_total}} has been confirmed. We are preparing your items for dispatch from {{fulfillment_center}}.",
    variables: ["{{order_number}}", "{{grand_total}}", "{{fulfillment_center}}"],
  },
  purchase_order_confirmation: {
    subject: "Purchase Order #{{po_number}} confirmed",
    preview: "PO #{{po_number}} has been approved for {{item_count}} line items. Expected dock arrival is {{expected_date}}.",
    variables: ["{{po_number}}", "{{item_count}}", "{{expected_date}}"],
  },
  return_label: {
    subject: "Your prepaid return label for #{{order_number}}",
    preview: "Attach the enclosed {{carrier_name}} return label to your parcel and drop it off at any authorized location within 14 days.",
    variables: ["{{order_number}}", "{{carrier_name}}"],
  },
};
