import type { EmailReceiptTemplateRecord } from "@simplishelf/opscards";

type TemplateDetailRow = readonly [label: string, variable: string];
interface TemplateDetailSet {
  title: string;
  rows: readonly TemplateDetailRow[];
}

const detailSets: Readonly<Record<string, TemplateDetailSet>> = {
  forgot_password: {
    title: "Account security",
    rows: [
      ["Account ID", "user_id"], ["Account holder", "user_name"], ["Account email", "user_email"],
      ["Reset requested", "reset_requested_at"], ["Link expires", "reset_expires_at"], ["Security help", "security_contact_email"],
    ],
  },
  welcome_user: {
    title: "Your account profile",
    rows: [
      ["User ID", "user_id"], ["Name", "user_name"], ["Email", "user_email"], ["Phone", "user_phone"],
      ["Role", "user_role"], ["Account status", "account_status"], ["Created", "account_created_at"],
      ["Assigned groups", "user_groups_html"], ["Access summary", "user_permissions_html"],
    ],
  },
  message: {
    title: "Message details",
    rows: [
      ["Message ID", "message_id"], ["To", "recipient_name"], ["Recipient email", "recipient_email"], ["Channel", "channel"],
      ["Priority", "priority"], ["Status", "message_status"], ["Subject", "subject"], ["Sent at", "sent_at"],
      ["Attachments", "attachments_html"],
    ],
  },
  payment_link: {
    title: "Payment and billing details",
    rows: [
      ["Customer", "customer_name"], ["Customer email", "customer_email"], ["Customer phone", "customer_phone"],
      ["Payment status", "payment_status"], ["Due date", "payment_due_date"], ["Billing address", "billing_address_html"],
      ["Accepted methods", "payment_methods_html"],
    ],
  },
  share_product_details: {
    title: "Product specifications",
    rows: [
      ["Product ID", "product_id"], ["SKU", "product_sku"], ["Brand", "product_brand"], ["Category", "product_category"],
      ["Full category", "product_category_path"], ["Tax category", "tax_category"], ["Variant", "product_variant"],
      ["Price", "product_price"], ["Discount", "product_discount"], ["Currency", "currency"], ["Availability", "stock_status"],
      ["Dimensions", "product_dimensions"], ["Weight", "product_weight"], ["Material", "product_material"],
      ["Color / size", "product_color_size"], ["Country of manufacture", "country_of_manufacture"],
      ["Manufactured / available from", "availability_dates"], ["Expiry date", "expiry_date"], ["Condition", "product_condition"],
      ["Minimum / maximum order", "order_quantity_range"], ["Pack type / quantity", "product_packaging"],
      ["Shipping required", "requires_shipping"], ["Fragile / hazardous / alcohol", "handling_flags"],
      ["UPC / model / HS code", "product_identifiers"], ["Certificates", "product_certificates"],
      ["Description", "product_description_html"],
      ["Warranty", "warranty_html"], ["Returns", "return_policy_html"], ["Available variants", "product_variants_html"],
      ["Inventory locations", "product_inventory_html"], ["Photos", "product_images_html"],
    ],
  },
  share_package_details: {
    title: "Package specifications",
    rows: [
      ["Package ID", "package_id"], ["Package type", "package_type"], ["Dimensions", "package_dimensions"],
      ["Empty weight", "package_weight"], ["Maximum weight", "max_weight"], ["Capacity", "package_capacity"],
      ["Packing weight limit", "packing_weight_limit"], ["Units per box", "units_per_box"],
      ["Material", "package_material"], ["Unit cost", "package_price"], ["Currency", "currency"],
      ["Status", "package_status"], ["Handling notes", "package_notes_html"],
      ["Photos", "package_images_html"], ["Inventory locations", "package_inventory_html"],
    ],
  },
  share_resource_details: {
    title: "Resource record",
    rows: [
      ["Resource ID", "resource_id"], ["Resource type", "resource_type"], ["Status", "resource_status"],
      ["Owner", "resource_owner"], ["Created", "resource_created_at"], ["Last updated", "resource_updated_at"],
      ["Source", "resource_source"],
    ],
  },
  share_lead_details: {
    title: "Lead profile",
    rows: [
      ["Lead ID", "lead_id"], ["Company", "business_name"], ["Contact", "lead_contact_name"],
      ["Job title", "lead_contact_title"], ["Email", "lead_email"], ["Phone", "lead_phone"],
      ["Company email", "company_email"], ["Company phone", "company_phone"], ["Industry", "industry"],
      ["Seniority / department", "lead_seniority_department"], ["Stage", "lead_stage"], ["Status", "lead_status"],
      ["Source", "lead_source"], ["Owner", "lead_owner"], ["Company website", "website"],
      ["Address", "address"], ["Company profile", "company_description"], ["Last contacted", "lead_last_contacted_at"],
    ],
  },
  share_pickup_location_details: {
    title: "Location operations",
    rows: [
      ["Location ID", "pickup_location_id"], ["Location code", "location_code"], ["Status", "location_status"],
      ["Address", "location_address_html"], ["Opening hours", "opening_hours_html"], ["Timezone", "location_timezone"],
      ["Services", "location_services_html"], ["Capacity", "location_capacity"], ["Manager", "location_manager"],
      ["Facility type", "facility_type"], ["Operating countries", "operating_countries"],
      ["Contact", "location_contact_email"], ["Phone", "location_contact_phone"], ["Inventory", "location_inventory_html"],
    ],
  },
  share_promo_details: {
    title: "Promotion terms",
    rows: [
      ["Promotion ID", "promo_id"], ["Code", "promo_code"], ["Status", "promo_status"],
      ["Discount type", "discount_type"], ["Discount value", "discount_value"], ["Starts", "promo_starts_at"],
      ["Ends", "promo_ends_at"], ["Minimum order", "minimum_order_value"], ["Usage limit", "usage_limit"],
      ["Maximum discount", "maximum_discount_cap"], ["Per-customer limit", "per_customer_limit"],
      ["Eligible channels / groups", "promotion_audience_html"], ["Eligible items", "eligible_products_html"],
    ],
  },
  share_purchase_order_details: {
    title: "Purchase order summary",
    rows: [
      ["Purchase order", "purchase_order_number"], ["Vendor", "vendor_name"], ["Vendor email", "vendor_email"],
      ["Vendor number", "vendor_number"], ["Status", "purchase_order_status"], ["Priority", "purchase_order_priority"],
      ["Currency", "currency"], ["Expected delivery", "expected_delivery_date"], ["Payment terms", "payment_terms"],
      ["Delivery address", "delivery_address_html"], ["Line items", "purchase_order_items_html"],
      ["Financial summary", "purchase_order_financials_html"], ["Associated shipments", "purchase_order_shipments_html"],
      ["Payments", "purchase_order_payments_html"], ["Assigned to", "assigned_to"], ["Approval", "approval_details_html"],
    ],
  },
  share_shipment_details: {
    title: "Shipment and tracking",
    rows: [
      ["Shipment ID", "shipment_id"], ["Status", "shipment_status"], ["Carrier", "carrier_name"],
      ["Service", "carrier_service"], ["Tracking number", "tracking_number"], ["Tracking link", "tracking_url"],
      ["Origin", "origin_address_html"], ["Destination", "destination_address_html"], ["Package", "shipment_package"],
      ["Estimated delivery", "estimated_delivery_date"], ["Items", "shipment_items_html"],
    ],
  },
  share_return_details: {
    title: "Return summary",
    rows: [
      ["Return ID", "return_id"], ["Order", "order_reference"], ["Status", "return_status"],
      ["Reason", "return_reason"], ["Items", "return_items_html"], ["Refund", "refund_amount"],
      ["Carrier", "return_carrier"], ["Tracking", "return_tracking_url"], ["Expected refund", "refund_expected_at"],
    ],
  },
  purchase_order_confirmation: {
    title: "Vendor and fulfillment details",
    rows: [
      ["Purchase order", "purchase_order_number"], ["Vendor", "vendor_name"], ["Vendor email", "vendor_email"],
      ["Vendor phone", "vendor_phone"], ["Status", "purchase_order_status"], ["Priority", "purchase_order_priority"],
      ["Expected delivery", "expected_delivery_date"], ["Payment terms", "payment_terms"],
      ["Delivery address", "delivery_address_html"], ["Approved by", "approved_by"], ["Approved at", "approved_at"],
    ],
  },
  storefront_order_confirmation: {
    title: "Store, payment, and delivery",
    rows: [
      ["Storefront order ID", "storefront_order_id"], ["Store / client", "client_name"], ["Web template", "web_template_name"],
      ["Client ID / template ID", "client_template_ids"], ["Order status", "order_status"],
      ["Customer ID", "customer_id"], ["Promotion code", "promo_code"], ["Promotion discount", "promo_discount"],
      ["Items", "order_details_html"],
      ["Payment method", "payment_method"], ["Payment status", "payment_status"], ["Payment reference", "payment_reference"],
      ["Fulfillment location", "fulfillment_location"], ["Carrier", "shipment_carrier"], ["Shipping service", "shipping_method"],
      ["Estimated delivery", "estimated_delivery_date"], ["Tracking", "shipment_tracking_url"],
      ["Shipment package / contents", "shipment_package_summary_html"],
    ],
  },
  order_receipt: {
    title: "Store, payment, and delivery",
    rows: [
      ["Storefront order ID", "storefront_order_id"], ["Store / client", "client_name"], ["Web template", "web_template_name"],
      ["Client ID / template ID", "client_template_ids"], ["Order status", "order_status"],
      ["Customer ID", "customer_id"], ["Promotion code", "promo_code"], ["Promotion discount", "promo_discount"],
      ["Items", "order_details_html"],
      ["Payment method", "payment_method"], ["Payment status", "payment_status"], ["Payment reference", "payment_reference"],
      ["Fulfillment location", "fulfillment_location"], ["Carrier", "shipment_carrier"], ["Shipping service", "shipping_method"],
      ["Estimated delivery", "estimated_delivery_date"], ["Tracking", "shipment_tracking_url"],
      ["Shipment package / contents", "shipment_package_summary_html"],
    ],
  },
  payment_receipt: {
    title: "Billing and transaction details",
    rows: [
      ["Transaction ID", "payment_transaction_id"], ["Payment date", "payment_date"], ["Order status", "order_status"],
      ["Billing name", "billing_name"], ["Billing email", "billing_email"], ["Billing phone", "billing_phone"],
      ["Billing address", "billing_address_html"], ["Card brand", "card_brand"], ["Card ending", "card_last4"],
      ["Payment gateway / type", "payment_gateway_type"], ["Amount paid", "amount_paid"],
      ["Refunded", "amount_refunded"], ["Settlement", "settlement_details_html"],
      ["Authorization", "authorization_code"], ["Provider references", "provider_references_html"], ["Invoice", "invoice_id"],
      ["Processing fees", "processing_fees_html"], ["Refund activity", "refund_activity_html"],
      ["Receipt", "receipt_url"],
    ],
  },
  return_label: {
    title: "Return and refund details",
    rows: [
      ["Return ID", "return_id"], ["Order ID", "order_id"], ["Reason", "return_reason"], ["Status", "return_status"],
      ["Items", "return_items_html"], ["Refund amount", "refund_amount"], ["Carrier", "carrier_name"],
      ["Tracking number", "tracking_number"], ["Tracking link", "tracking_url"], ["Drop-off by", "dropoff_by"],
    ],
  },
  event_invitation: {
    title: "Meeting invitation details",
    rows: [
      ["Event ID", "event_id"], ["Type", "event_type"], ["Priority", "event_priority"],
      ["Starts", "starts_at"], ["Ends", "ends_at"], ["Timezone", "time_zone"],
      ["Organizer email", "organizer_email"], ["Invitee", "invitee_name"], ["Invitee email", "invitee_email"],
      ["Invitees", "event_invitees_html"], ["Response", "response_status"],
      ["Response requested by", "response_deadline"], ["Meeting link", "meeting_link"], ["Agenda", "agenda_html"],
    ],
  },
  import_report: {
    title: "Import run details",
    rows: [
      ["Import ID", "import_id"], ["Source file", "source_filename"], ["Started", "import_started_at"],
      ["Completed", "import_completed_at"], ["Created by", "import_created_by"], ["Total rows", "total_records"],
      ["Imported", "successful_records"], ["Failed", "failed_records"], ["Skipped", "skipped_records"],
      ["Duration", "import_duration"], ["Download report", "report_download_url"],
    ],
  },
  cold_outreach: {
    title: "Business and contact details",
    rows: [
      ["Business", "business_name"], ["Category", "category"], ["Contact", "contact_name"],
      ["Contact role", "contact_role"], ["Email", "contact_email"], ["Phone", "phone"],
      ["Address", "address"], ["City", "city"], ["State / region", "state"], ["Postal code", "postal_code"],
      ["All categories", "business_categories"],
      ["Website", "website"], ["Business description", "business_description"],
      ["Account owner", "sender_name"], ["Owner role", "sender_role"],
      ["Mailing address", "mailing_address"], ["Email preferences", "unsubscribe_url"],
    ],
  },
  support_ticket_update: {
    title: "Support ticket details",
    rows: [
      ["Ticket number", "ticket_number"], ["Title", "ticket_title"], ["Status", "ticket_status"],
      ["Priority", "ticket_priority"], ["Category / platform", "ticket_classification"],
      ["Requester", "ticket_requester_html"], ["Assigned support owner", "ticket_assignee"],
      ["Created / updated", "ticket_timestamps_html"], ["SLA due", "ticket_sla_due_at"],
      ["Related order", "ticket_order_reference"], ["Tags", "ticket_tags_html"],
      ["Attachments", "ticket_attachments_html"], ["Conversation", "ticket_conversation_html"],
    ],
  },
  storefront_stripe_payment_receipt: {
    title: "Order and delivery follow-up",
    rows: [
      ["Order status", "order_status"], ["Payment captured", "payment_created_at"], ["Card brand", "card_brand"],
      ["Card ending", "card_last4"], ["Shipping address", "shipping_address_html"],
      ["Order ID", "order_id"], ["Currency / amount", "currency_amount"], ["Payment intent", "payment_intent_id"],
      ["Shipment tracking", "shipment_tracking_html"], ["Receipt link", "receipt_url"],
    ],
  },
  storefront_paypal_payment_receipt: {
    title: "Order and delivery follow-up",
    rows: [
      ["Order status", "order_status"], ["Payment captured", "payment_created_at"], ["Payment method", "payment_method"],
      ["Payer reference", "payer_reference"], ["Shipping address", "shipping_address_html"],
      ["Order ID", "order_id"], ["Currency / amount", "currency_amount"], ["PayPal order / capture", "paypal_references_html"],
      ["Shipment tracking", "shipment_tracking_html"], ["Receipt link", "receipt_url"],
    ],
  },
};

const productViewRows = [
  ["Product identity", "product_view_identity"], ["Product title", "product_title"], ["Brand and category", "product_brand_category"],
  ["Price per unit", "product_price_per_unit"], ["List price", "product_list_price"],
  ["Final price", "product_final_price"], ["Currency region", "product_currency_country"], ["Discount mode", "product_discount_type"],
  ["Discount and pricing mode", "product_discount_details"], ["Minimum / maximum order quantity", "product_order_limits"],
  ["Available quantity", "product_available_quantity"], ["Available stock", "product_available_stock"],
  ["Total available stock", "product_total_available_stock"], ["Size label", "product_size_label"],
  ["Color label / hex", "product_color_details"], ["Item modified", "product_item_modified"],
  ["Package quantity / unit", "product_package_details"], ["Package dimensions / weight", "product_package_measurements"],
  ["Shipping and handling flags", "product_handling_flags"], ["UPC / model / HS code", "product_identifiers"],
  ["Certificates", "product_certificates"], ["Manufactured on", "product_date_of_manufacture"],
  ["Expiry / availability dates", "product_availability_dates"], ["Availability timezone", "product_availability_timezone"],
  ["Description", "product_description_html"], ["Warranty", "warranty_html"], ["Return policy", "return_policy_html"],
  ["Modification history", "product_modification_html"], ["Variant catalog", "product_variants_html"],
  ["Inventory by location", "product_inventory_html"], ["Product images", "product_images_html"],
] as const satisfies readonly TemplateDetailRow[];

const packageViewRows = [
  ["Package name / type", "package_identity"], ["Dimensions", "package_dimensions"],
  ["Weight / capacity limits", "package_capacity_limits"], ["Unit price / currency", "package_price_currency"],
  ["Package notes", "package_notes_html"], ["Package photos", "package_images_html"],
  ["Inventory by location", "package_inventory_html"], ["Related orders", "package_related_orders_html"],
  ["Related purchase orders", "package_related_purchase_orders_html"],
] as const satisfies readonly TemplateDetailRow[];

const orderViewRows = [
  ["Client ID", "client_id"], ["Storefront template ID", "web_template_id"], ["Placed at", "order_placed_at"],
  ["Currency", "order_currency"], ["Customer name", "customer_name_parts"], ["Customer email / phone", "order_customer_contact_html"],
  ["Shipping address", "shipping_address_html"],
  ["Applied promotion", "applied_promo_html"], ["Customer first / last name", "customer_name_parts"],
  ["Financial breakdown", "order_financial_breakdown_html"], ["Line items with product and variant data", "order_details_html"],
  ["Payment record", "order_payment_details_html"], ["Shipment records", "order_shipments_html"],
  ["Delivery notes", "delivery_instructions"],
] as const satisfies readonly TemplateDetailRow[];

const purchaseOrderViewRows = [
  ["Purchase order ID", "purchase_order_id"], ["Terms and conditions", "purchase_order_terms_html"],
  ["Purchase order lead", "purchase_order_lead_html"], ["Product variants and terms", "purchase_order_items_html"],
  ["Shipment package, product and courier details", "purchase_order_shipments_html"], ["Payment records", "purchase_order_payments_html"],
  ["Attachments", "purchase_order_attachments_html"], ["Assignment", "purchase_order_assignment_html"],
  ["Approval / rejection history", "purchase_order_decision_html"], ["Order summary and pending balance", "purchase_order_financials_html"],
] as const satisfies readonly TemplateDetailRow[];

const pickupLocationViewRows = [
  ["Location identity / status", "location_identity_status"], ["Country / currency", "location_country_currency"],
  ["Shiprocket pickup ID", "shiprocket_pickup_location_id"], ["Shippo address ID", "shippo_address_id"],
  ["Primary contact", "location_primary_contact_html"], ["Address", "location_address_html"],
  ["All saved addresses", "location_addresses_html"], ["Inventory thresholds and service posture", "location_inventory_html"],
  ["Product stock rows", "location_products_html"], ["Package stock rows", "location_packages_html"],
  ["Operating countries / facility", "location_operating_profile"],
] as const satisfies readonly TemplateDetailRow[];

const promotionViewRows = [
  ["Promotion name", "promotion_name"], ["Description", "promotion_description_html"],
  ["Code / ID", "promotion_identifiers"], ["Discount and limits", "promotion_discount_limits_html"],
  ["Schedule", "promotion_schedule"], ["Status / active / deleted", "promotion_state"],
  ["Currency / voucher behavior", "promotion_financial_settings"],
  ["Audience scope", "promotion_audience_html"], ["Target user groups", "promotion_user_groups_html"],
  ["Eligible user rules", "promotion_user_rules_html"], ["Eligible group rules", "promotion_group_rules_html"],
  ["Eligible products / categories", "promotion_eligible_items_html"],
  ["Redemptions", "promotion_redemptions_html"], ["Orders using promotion", "promotion_orders_html"],
  ["Purchase orders using promotion", "promotion_purchase_orders_html"],
] as const satisfies readonly TemplateDetailRow[];

const leadViewRows = [
  ["Lead identity / contact", "lead_identity_contact_html"], ["Lead first / last name", "lead_name_parts"],
  ["Email / phone", "lead_contact_channels_html"], ["Job title / seniority / department", "lead_role_details"],
  ["Stage / source / status", "lead_pipeline_details"], ["LinkedIn profile", "lead_linkedin"],
  ["Company logo", "company_logo_url"], ["Company subtitle / profile", "company_profile_summary"],
  ["Industry / size / revenue", "company_business_metrics"], ["Price level", "company_price_level"],
  ["Company phone / email / fax", "company_contact_channels_html"], ["Company fax", "company_fax"],
  ["Owner description", "company_owner_description"], ["Company description", "company_description_html"],
  ["Social profiles", "company_social_profiles_html"], ["Lead labels", "lead_labels_html"],
  ["Additional company contacts", "company_leads_html"], ["Assigned agent", "lead_assigned_agent_html"],
  ["Company and contact addresses", "lead_addresses_html"],
] as const satisfies readonly TemplateDetailRow[];

const shipmentViewRows = [
  ["Fulfillment shipment ID / status", "shipment_identity_status"], ["Tracking", "shipment_tracking_details_html"],
  ["Carrier / service / selected courier", "shipment_carrier_service"], ["Fulfillment location / pickup", "shipment_pickup_location_html"],
  ["Destination", "shipment_destination_html"], ["Estimated delivery", "shipment_estimated_delivery"],
  ["Weight / item count", "shipment_totals"], ["Allocated products and variants", "shipment_items_html"],
  ["Packages and packaging costs", "shipment_packages_html"], ["Courier options", "shipment_courier_options_html"],
  ["Shipment and shipping cost", "shipment_cost_summary"],
] as const satisfies readonly TemplateDetailRow[];

const paymentViewRows = [
  ["Payment ID / type", "payment_id_type"], ["Entity / order", "payment_entity_details"],
  ["Customer contact", "payment_customer_details_html"], ["Payment method / gateway / test mode", "payment_method_details"],
  ["Billing and shipping addresses", "payment_addresses_html"], ["Order and paid amounts", "payment_amount_breakdown_html"],
  ["Tax and processor fees", "payment_fee_breakdown_html"],
  ["Refund state and history", "payment_refund_details_html"], ["Settlement record", "payment_settlement_details_html"],
  ["Card / bank / wallet details", "payment_instrument_details_html"], ["Provider references", "payment_provider_references_html"],
  ["Payment dates", "payment_timestamps_html"], ["Payment error", "payment_error_details_html"],
  ["Invoice and receipt", "payment_documents_html"],
] as const satisfies readonly TemplateDetailRow[];

const eventViewRows = [
  ["Event title / type / priority", "event_identity_details"], ["Response status", "response_status"], ["Location", "event_location"],
  ["Start / end / timezone", "event_schedule_details"],
  ["Calendar appearance", "event_calendar_appearance"], ["All-day event", "event_all_day"],
  ["Invited users and groups", "event_invitees_html"], ["Event description", "agenda_html"],
] as const satisfies readonly TemplateDetailRow[];

const viewComponentRows: Readonly<Record<string, readonly TemplateDetailRow[]>> = {
  welcome_user: [["First / last name", "user_name_parts"], ["Last sign-in", "user_last_login_at"], ["Security badges", "user_security_badges_html"]],
  message: [
    ["Message title", "message_title"], ["Message body", "message_body_html"], ["Scheduled delivery", "scheduled_at"],
    ["Timezone", "timezone"], ["Selected user IDs", "recipient_user_ids"], ["Selected group IDs", "recipient_user_group_ids"],
    ["Resolved recipients", "message_recipients_html"], ["Sender role / company", "sender_profile_html"],
  ],
  support_ticket_update: [
    ["Ticket ID", "ticket_id"], ["Ticket number", "ticket_number"], ["Ticket title", "ticket_title"],
    ["Description", "ticket_description_html"], ["Status", "ticket_status"], ["Priority", "ticket_priority"],
    ["Category / platform", "ticket_classification"], ["Requester", "ticket_requester_html"],
    ["Assigned support owner", "ticket_assignee"], ["Created / updated", "ticket_timestamps_html"],
    ["SLA due", "ticket_sla_due_at"], ["Related order", "ticket_order_reference"], ["Tags", "ticket_tags_html"],
    ["Attachments", "ticket_attachments_html"], ["Conversation", "ticket_conversation_html"],
  ],
  payment_link: [["Payment link ID / URL", "payment_link_details_html"], ["Customer ID", "customer_id"], ["Amount due", "amount_due"]],
  share_product_details: productViewRows,
  share_package_details: packageViewRows,
  share_lead_details: leadViewRows,
  cold_outreach: [
    ...leadViewRows, ["Google Maps listing", "google_maps_listing_url"], ["Place / CID identifiers", "google_maps_identifiers"],
    ["Search query", "google_maps_search_query"], ["Rating and review count", "google_maps_rating_summary"],
    ["Primary / all categories", "business_categories"],
    ["Address and location context", "business_location_profile_html"], ["Opening hours and popularity", "business_hours_and_popular_times_html"],
    ["Review distribution and topics", "business_review_summary_html"], ["Recent reviews", "business_recent_reviews_html"],
    ["Questions and answers", "business_questions_answers_html"], ["Customer / owner updates", "business_updates_html"],
    ["Business photos", "business_images_html"], ["Services and attributes", "business_additional_attributes_html"],
    ["Discovery and web results", "business_discovery_html"],
    ["Contact resources", "business_contact_resources_html"], ["Scraped at", "business_scraped_at"],
  ],
  share_pickup_location_details: pickupLocationViewRows,
  share_promo_details: promotionViewRows,
  share_purchase_order_details: purchaseOrderViewRows,
  purchase_order_confirmation: purchaseOrderViewRows,
  share_shipment_details: shipmentViewRows,
  share_return_details: [
    ["Order and return identity", "return_order_details"], ["Return item details", "return_items_html"],
    ["Refund state / timing", "return_refund_details_html"], ["Return label and carrier", "return_label_details_html"],
  ],
  storefront_order_confirmation: orderViewRows,
  order_receipt: orderViewRows,
  payment_receipt: paymentViewRows,
  return_label: [["Order / return identity", "return_order_details"], ["Return items", "return_items_html"], ["Refund details", "return_refund_details_html"], ["Drop-off deadline", "dropoff_by"]],
  event_invitation: eventViewRows,
  storefront_stripe_payment_receipt: [...paymentViewRows, ["Related order", "order_reference"], ["Order details", "order_details_html"]],
  storefront_paypal_payment_receipt: [...paymentViewRows, ["Related order", "order_reference"], ["Order details", "order_details_html"]],
};

const escapeHtml = (value: string): string => value.replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[character] ?? character));

const detailValue = (label: string, variable: string): string => {
  if (variable.endsWith("_html")) return `{{${variable}}}`;
  if (variable.endsWith("_url") || variable === "website" || label.toLowerCase().includes("website")) {
    return `<a href="{{${variable}}}" style="color:#0f766e;text-decoration:underline;">{{${variable}}}</a>`;
  }
  if (variable.endsWith("_email") || label.toLowerCase().includes("email")) {
    return `<a href="mailto:{{${variable}}}" style="color:#0f766e;text-decoration:none;">{{${variable}}}</a>`;
  }
  if (variable.endsWith("_phone") || label.toLowerCase().includes("phone")) {
    return `<a href="tel:{{${variable}}}" style="color:#0f766e;text-decoration:none;">{{${variable}}}</a>`;
  }
  return `{{${variable}}}`;
};

const detailTable = (set: TemplateDetailSet): string => `
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin-top:10px;border:1px solid #dbe4ef;border-radius:12px;overflow:hidden;background-color:#ffffff;">
  ${set.rows.map(([label, variable]) => `<tr><td width="38%" valign="top" style="padding:9px 12px;border-bottom:1px solid #edf1f5;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;font-weight:600;color:#64748b;">${escapeHtml(label)}</td><td valign="top" style="padding:9px 12px;border-bottom:1px solid #edf1f5;overflow-wrap:anywhere;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:19px;color:#172033;">${detailValue(label, variable)}</td></tr>`).join("\n  ")}
</table>`;

const replaceEmailBranding = (html: string): string => html
  .replaceAll(
    "background:linear-gradient(135deg,#087d70 0%,#0f5c52 100%);background-color:#087d70;padding:22px 28px;",
    "background-color:#172033;border-top:6px solid #0f766e;padding:22px 28px;",
  )
  .replaceAll(
    "background-color:#f6faf8;border-top:1px solid #e1ece6;padding:20px 28px;",
    "background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 28px;",
  )
  .replaceAll("background-color:#f2f6f4", "background-color:#f1f5f9")
  .replaceAll("border:1px solid #d8e5de", "border:1px solid #cbd5e1")
  .replaceAll("color:#1e352b", "color:#334155")
  .replaceAll("color:#122b20", "color:#172033")
  .replaceAll("color:#4a6358", "color:#475569")
  .replaceAll("color:#18382b", "color:#172033")
  .replaceAll("color:#546c61", "color:#475569")
  .replaceAll("color:#7a9086", "color:#64748b")
  .replaceAll("background-color:#087d70", "background-color:#0f766e")
  .replaceAll("color:#087d70", "color:#0f766e")
  .replaceAll("border:1px solid #dce8e1", "border:1px solid #dbe4ef")
  .replaceAll("border-bottom:1px solid #e6eee9", "border-bottom:1px solid #e2e8f0")
  .replaceAll("color:#5b7368", "color:#64748b")
  .replaceAll("color:#142e23", "color:#172033");

const replaceButton = (html: string, label: string, urlVariable: string): string =>
  html.replace(/<a href="{{website}}"([^>]*)>([^<]*)<\/a>/, (_match, attributes: string, text: string) =>
    `<a href="{{${urlVariable}}}"${attributes.replace("background-color:#087d70", "background-color:#0f766e")}>${label || text}</a>`);

const secureAccountTemplates = (record: EmailReceiptTemplateRecord): EmailReceiptTemplateRecord => {
  if (record.id === "forgot_password") {
    let htmlContent = record.htmlContent
      .replaceAll("Your password was reset", "Reset your {{company_name}} password")
      .replace(
        "We received a password reset request for your <strong>{{company_name}}</strong> account. Use the temporary credential below to sign in, then update your password right away.",
        "We received a request to reset the password for {{user_email}}. Use the secure, single-use link below. It expires automatically for your protection.",
      )
      .replace(/<tr><td[^>]*>Temporary password<\/td><td[^>]*><code>{{password}}<\/code><\/td><\/tr>/, "<tr><td style=\"padding:9px 12px;border-bottom:1px solid #e6eee9;font-size:12px;font-weight:600;color:#5b7368;width:38%;text-transform:uppercase;letter-spacing:0.03em;\">Link expires</td><td style=\"padding:9px 12px;border-bottom:1px solid #e6eee9;font-size:13px;font-weight:600;color:#142e23;\">{{reset_expires_at}}</td></tr>")
      .replace("Questions? Contact", "If you did not request this change, contact support immediately. Questions? Contact");
    htmlContent = replaceButton(htmlContent, "Reset password", "password_reset_url");
    return {
      ...record,
      subject: "Reset your {{company_name}} password",
      notes: "Sent after a password reset request. Uses a single-use expiring reset link and never includes a password in email.",
      htmlContent,
      plainTextContent: "Password reset requested for {{user_email}}. Reset link: {{password_reset_url}}\nLink expires: {{reset_expires_at}}\nRequested: {{reset_requested_at}}\n{{company_name}} · {{support_email}} · {{support_phone}}",
      requiredVariables: record.requiredVariables.filter((variable) => variable !== "password"),
    };
  }

  if (record.id === "welcome_user") {
    let htmlContent = record.htmlContent
      .replace("Your account has been created and is ready to activate. Confirm your email address below and sign in with your temporary password.", "Your account is ready to activate. Confirm your email address below, then create your password in the secure account portal.")
      .replace(/<tr><td[^>]*>Temporary password<\/td><td[^>]*><code>{{temporary_password}}<\/code><\/td><\/tr>/, "<tr><td style=\"padding:9px 12px;border-bottom:1px solid #e6eee9;font-size:12px;font-weight:600;color:#5b7368;width:38%;text-transform:uppercase;letter-spacing:0.03em;\">Account role</td><td style=\"padding:9px 12px;border-bottom:1px solid #e6eee9;font-size:13px;font-weight:600;color:#142e23;\">{{user_role}}</td></tr>");
    htmlContent = replaceButton(htmlContent, "Activate account", "confirm_account_link");
    return {
      ...record,
      subject: "Welcome to {{company_name}}, {{user_name}}",
      notes: "Sent when an account is created. Confirms identity, role, account state, and access groups, then asks the user to activate securely.",
      htmlContent,
      plainTextContent: "Welcome, {{user_name}}. Confirm your account at {{confirm_account_link}}\nUser ID: {{user_id}} · Role: {{user_role}} · Status: {{account_status}}\n{{company_name}} · {{support_email}} · {{support_phone}}",
      requiredVariables: record.requiredVariables.filter((variable) => variable !== "temporary_password"),
    };
  }

  return record;
};

const supplementalPanel = (set: TemplateDetailSet): string => `
<div style="margin:22px 0 24px;padding:0;font-family:Arial,Helvetica,sans-serif;">
  <div style="font-size:18px;line-height:24px;font-weight:700;color:#172033;">${escapeHtml(set.title)}</div>
  ${detailTable(set)}
</div>`;

function insertSupplementalDetails(record: EmailReceiptTemplateRecord, html: string, panel: string): string {
  const footerRows = [...html.matchAll(/<tr>\s*<td\b[^>]*style="([^"]*)"[^>]*>/gi)]
    .filter((match) => /background-color:\s*#(?:f8fafc|f6faf8)/i.test(match[1]) && /border-top:\s*1px solid/i.test(match[1]));
  // Place all business-specific details before the first footer row so they
  // remain part of the message body instead of appearing after support details.
  const footerIndex = footerRows[0]?.index;
  if (footerIndex !== undefined) {
    return `${html.slice(0, footerIndex)}<tr><td style="padding:2px 28px 20px;">${panel}</td></tr>\n${html.slice(footerIndex)}`;
  }

  return html;
}

const collectMergeVariables = (record: EmailReceiptTemplateRecord, htmlContent: string): string[] => {
  const found = new Set(record.requiredVariables);
  for (const content of [record.subject, htmlContent, record.plainTextContent]) {
    for (const match of content.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g)) found.add(match[1].trim());
  }
  return [...found];
};

export function enhanceEmailTemplateRecord(source: EmailReceiptTemplateRecord): EmailReceiptTemplateRecord {
  const secured = secureAccountTemplates(source);
  const baseDetailSet = detailSets[secured.id];
  if (!baseDetailSet) return secured;
  const seenVariables = new Set<string>();
  const detailSet: TemplateDetailSet = {
    title: baseDetailSet.title,
    rows: [...baseDetailSet.rows, ...(viewComponentRows[secured.id] ?? [])].filter((row) => {
      if (seenVariables.has(row[1])) return false;
      seenVariables.add(row[1]);
      return true;
    }),
  };

  const brandedHtml = replaceEmailBranding(secured.htmlContent);
  const htmlContent = insertSupplementalDetails(secured, brandedHtml, supplementalPanel(detailSet));
  const plainTextDetails = detailSet.rows.map(([label, variable]) => `${label}: {{${variable}}}`).join("\n");
  return {
    ...secured,
    htmlContent,
    plainTextContent: `${secured.plainTextContent}\n\n${detailSet.title}\n${plainTextDetails}`,
    requiredVariables: collectMergeVariables(secured, htmlContent),
  };
}
