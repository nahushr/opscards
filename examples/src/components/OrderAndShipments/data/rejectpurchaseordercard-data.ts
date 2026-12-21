import { toast, type RejectPurchaseOrderCardProps } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const rejectPurchaseOrderCardProps: RejectPurchaseOrderCardProps = {
  title: "Reject Purchase Order · PO-1002",
  description:
    "Are you sure you want to reject purchase order PO-1002 from Patagonia Logistics? This action will mark the purchase order as rejected, prevent further fulfillment, and notify the vendor.",
  itemDetails: [
    { label: "Purchase Order", value: "PO-1002" },
    { label: "Vendor", value: "Patagonia Logistics" },
    { label: "Order Total", value: "$3,097.30" },
  ],
  showReason: true,
  requireReason: true,
  reasonLabel: "Rejection reason",
  reasonPlaceholder: "Select a rejection reason",
  reasonOptions: [
    "Pricing / discount discrepancy",
    "Damaged or sub-standard goods",
    "Delivery timeline cannot be met",
    "Duplicate or unauthorized order",
    "Quality / compliance non-conformance",
    "Vendor requested cancellation",
    "Other",
  ],
  defaultReason: "Delivery timeline cannot be met",
  showNotes: true,
  notesLabel: "Internal notes (optional)",
  notesPlaceholder: "Add relevant context for audit history...",
  confirmLabel: "Reject Purchase Order",
  cancelLabel: "Cancel",
  showCancelButton: true,
  disabledBgCard: false,
  onCancel: () => {
    logToShowcaseConsole("[RejectPurchaseOrderCard] cancel");
    toast.info("Rejection cancelled");
  },
  onConfirm: (data) => {
    logToShowcaseConsole(data, "[RejectPurchaseOrderCard] confirm");
    toast.error(`Purchase order PO-1002 rejected (${data.reason ?? "No reason"})`);
  },
  testId: "reject-purchase-order-card-example",
};
