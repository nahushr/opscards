import type { ComponentApiDoc } from "../../../types";

export const approvePurchaseOrderCardApiDoc: ComponentApiDoc = {
  id: "approve-purchase-order-card",
  name: "ApprovePurchaseOrderCard",
  badge: "ORDER",
  description:
    "Prop-driven standalone card for approving a purchase order (with summary details, optional reason dropdown, and internal notes). Used inline or inside PurchaseOrderGrid modals.",
  props: [
    { name: "title", type: "ReactNode", required: true, description: "Card heading." },
    { name: "description", type: "ReactNode", required: false, description: "Descriptive message below the title." },
    { name: "icon", type: "ReactNode", required: false, description: "Optional icon override in the header badge." },
    { name: "itemDetails", type: "readonly PurchaseOrderDecisionItemDetail[]", required: false, description: "Key/value summary rows (e.g. Purchase Order, Vendor, Order Total)." },
    { name: "showReason", type: "boolean", required: false, defaultValue: "false", description: "Whether to render the PolyForm SelectInput reason dropdown." },
    { name: "requireReason", type: "boolean", required: false, defaultValue: "false", description: "Whether a non-empty reason is required before confirming." },
    { name: "reasonLabel", type: "string", required: false, description: "Label for the reason dropdown." },
    { name: "reasonPlaceholder", type: "string", required: false, description: "Placeholder for the reason dropdown." },
    { name: "reasonOptions", type: "readonly string[]", required: false, description: "Caller-provided list of reason options." },
    { name: "defaultReason", type: "string", required: false, description: "Initial selected reason." },
    { name: "showNotes", type: "boolean", required: false, defaultValue: "false", description: "Whether to render the internal notes textarea." },
    { name: "notesLabel", type: "string", required: false, defaultValue: '"Internal notes (optional)"', description: "Label for the notes textarea." },
    { name: "notesPlaceholder", type: "string", required: false, description: "Placeholder for the notes textarea." },
    { name: "confirmLabel", type: "string", required: false, defaultValue: '"Approve Purchase Order"', description: "Primary action button label." },
    { name: "cancelLabel", type: "string", required: false, defaultValue: '"Cancel"', description: "Cancel button label." },
    { name: "showCancelButton", type: "boolean", required: false, defaultValue: "true", description: "Whether to render the Cancel button when onCancel is provided." },
    { name: "disabledBgCard", type: "boolean", required: false, defaultValue: "false", description: "Removes outer card border/background when embedded in a modal." },
    { name: "loading", type: "boolean", required: false, defaultValue: "false", description: "Controlled loading state." },
    { name: "onConfirm", type: "(data: PurchaseOrderDecisionSubmitData) => void | Promise<void>", required: true, description: "Called when the user confirms approval." },
    { name: "onCancel", type: "() => void", required: false, description: "Called when Cancel is clicked." },
    { name: "testId", type: "string", required: false, defaultValue: '"approve-purchase-order-card"', description: "Root data-test-id prefix." },
  ],
  typeReference: {
    name: "ApprovePurchaseOrderCardProps",
    summary: "Props for ApprovePurchaseOrderCard.",
    typescriptInterface: `export interface PurchaseOrderDecisionItemDetail {
  label: string;
  value: ReactNode;
}

export interface PurchaseOrderDecisionSubmitData {
  reason?: string;
  notes?: string;
}

export type ApprovePurchaseOrderCardProps = PurchaseOrderDecisionCardBaseProps;`,
  },
};
