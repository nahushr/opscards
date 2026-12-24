import type { EmailTemplateSidebarNavigationData } from "@simplishelf/opscards";
import { emailReceiptTemplateRecords } from "./email-template-data";

export { emailReceiptTemplateRecords };
export * from "./web-template-data";

export const emailTemplateSidebarData: EmailTemplateSidebarNavigationData = {
  groups: [...new Set(emailReceiptTemplateRecords.map((template) => template.category))].map((category) => ({
    id: category.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    label: category,
    templates: emailReceiptTemplateRecords
      .filter((template) => template.category === category)
      .map((template) => ({ id: template.id, label: template.label })),
  })),
};

const commonPreviewValues: Record<string, string> = {
  company_name: "Northstar Outfitters",
  support_email: "support@northstaroutfitters.example",
  support_phone: "+1 (512) 555-0148",
  website: "https://northstaroutfitters.example",
  customer_name: "Jordan Taylor",
  customer_email: "jordan.taylor@example.com",
  customer_phone: "+1 (415) 555-0198",
  user_name: "Jordan Taylor",
  user_email: "jordan.taylor@example.com",
  first_name: "Jordan",
  last_name: "Taylor",
  order_reference: "NS-ORD-10482",
  order_number: "NS-ORD-10482",
  payment_id: "PAY-20481",
  payment_reference: "PAY-20481",
  payment_status_label: "Paid",
  payment_status: "Paid",
  amount_paid: "$248.00",
  payment_amount: "$248.00 USD",
  grand_total: "$248.00",
  order_total: "$248.00",
  currency: "USD",
  gateway_label: "Stripe",
  gateway_badge: "CARD PAYMENT",
  document_label: "ORDER CONFIRMATION",
  copyright_year: "2026",
  logo_url: "https://placehold.co/180x48/0f766e/ffffff?text=Northstar",
  logo_html: '<div style="display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:10px;background:#0f766e;color:#fff;font:bold 18px Arial">N</div>',
  product_title: "Trail Shell Jacket",
  product_image_url: "https://placehold.co/640x360/e2e8f0/334155?text=Trail+Shell+Jacket",
  product_url: "https://northstaroutfitters.example/products/trail-shell-jacket",
  amount: "$248.00",
  total: "$248.00",
  status: "Completed",
  business_name: "Alpine Trail Supply",
  category: "Outdoor clothing and equipment shop",
  city: "Austin",
  state: "Texas",
  address: "316 Congress Ave, Austin, TX 78701",
  phone: "+1 (512) 555-0186",
  password: "Use the secure reset link below",
  temporary_password: "Welcome-2026",
  confirm_account_link: "https://northstaroutfitters.example/confirm-account",
  checkout_url: "https://northstaroutfitters.example/checkout/NS-ORD-10482",
  tracking_url: "https://northstaroutfitters.example/track/NS-ORD-10482",
};

const sampleHtmlValue = (variable: string): string => {
  if (variable === "logo_html") return commonPreviewValues.logo_html;
  if (variable === "shipments_html") return '<table role="presentation" width="100%" cellpadding="8" style="border-collapse:collapse"><tr><th align="left">Shipment</th><th align="left">Carrier</th><th align="left">Status</th></tr><tr><td>NS-SHP-10482</td><td>UPS Ground</td><td>Label created</td></tr></table>';
  if (variable.includes("financial") || variable.includes("summary")) return '<p><strong>Subtotal:</strong> $228.00<br><strong>Shipping:</strong> $20.00<br><strong>Total:</strong> $248.00</p>';
  if (variable.includes("order_details")) return '<table role="presentation" width="100%" cellpadding="8" style="border-collapse:collapse"><tr><th align="left">Item</th><th align="right">Qty</th><th align="right">Total</th></tr><tr><td>Trail Shell Jacket · Spruce · M</td><td align="right">1</td><td align="right">$228.00</td></tr></table>';
  if (variable.includes("billing") || variable.includes("address")) return '<p>316 Congress Ave<br>Austin, TX 78701<br>United States</p>';
  if (variable.includes("details") || variable.includes("description") || variable === "message_body_html") return '<p>Sample <strong>template content</strong> for a realistic live preview.</p>';
  if (variable.endsWith("_html")) return `<p>Sample <strong>${variable.replace(/_html$/i, "").replace(/_/g, " ")}</strong> content.</p>`;
  return `<p>Sample ${variable.replace(/_/g, " ")}.</p>`;
};

export const createEmailTemplatePreviewValues = (
  variables: readonly string[],
  emailKey?: string,
): Record<string, string> =>
  Object.fromEntries(variables.map((variable) => {
    const normalized = variable.toLowerCase();
    if (normalized === "document_label") {
      const label = emailKey?.includes("payment")
        ? "PAYMENT RECEIPT"
        : emailKey === "order_receipt"
          ? "ORDER RECEIPT"
          : "ORDER CONFIRMATION";
      return [variable, label];
    }
    if (normalized.endsWith("_html")) return [variable, sampleHtmlValue(normalized)];
    if (normalized.endsWith("_image_url")) return [variable, `https://placehold.co/640x360/e2e8f0/334155?text=${encodeURIComponent(normalized.replace(/_image_url$/, "").replace(/_/g, " "))}`];
    if (normalized.endsWith("_url") && commonPreviewValues[normalized] === undefined) return [variable, `https://northstaroutfitters.example/${normalized.replace(/_url$/, "").replace(/_/g, "-")}`];
    if (commonPreviewValues[normalized] !== undefined) return [variable, commonPreviewValues[normalized]];
    if (normalized.endsWith("_email")) return [variable, `${normalized.replace(/_email$/, "").replace(/_/g, ".")}@northstaroutfitters.example`];
    if (normalized.endsWith("_phone")) return [variable, "+1 (512) 555-0148"];
    return [variable, `Sample ${normalized.replace(/_/g, " ")}`];
  }));

export const emailReceiptTemplateLabels = {
  title: "Email & receipt templates",
  subtitle: "Edit SQL-seeded templates and preview the rendered message with sample merge values.",
  navigationTitle: "Template library",
  navigationAriaLabel: "Email and receipt templates",
  emptyTemplates: "No templates configured.",
  subject: "Email subject",
  htmlContent: "HTML content",
  plainTextContent: "Plain-text fallback",
  requiredVariables: "Required variables",
  previewValues: "Preview values",
  previewValuesDescription: "Change sample values to see the template renderer update. HTML merge fields accept markup.",
  renderedPreview: "Rendered template",
  htmlPreview: "HTML",
  textPreview: "Plain text",
  emailType: "Email",
  receiptType: "Receipt",
  save: "Save template",
  saving: "Saving…",
} as const;
