import { toast, type ApprovePurchaseOrderCardProps } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const approvePurchaseOrderCardProps: ApprovePurchaseOrderCardProps = {
  title: "Approve Purchase Order · PO-1002",
  description:
    "Are you sure you want to approve purchase order PO-1002 from Patagonia Logistics? You can record or complete payment after approval.",
  itemDetails: [
    { label: "Purchase Order", value: "PO-1002" },
    { label: "Vendor", value: "Patagonia Logistics" },
    { label: "Order Total", value: "$3,097.30" },
  ],
  showNotes: true,
  notesLabel: "Internal notes (optional)",
  notesPlaceholder: "Add approval context for audit history...",
  confirmLabel: "Approve Purchase Order",
  cancelLabel: "Cancel",
  showCancelButton: true,
  disabledBgCard: false,
  onCancel: () => {
    logToShowcaseConsole("[ApprovePurchaseOrderCard] cancel");
    toast.info("Approval cancelled");
  },
  onConfirm: (data) => {
    logToShowcaseConsole(data, "[ApprovePurchaseOrderCard] confirm");
    toast.success("Purchase order PO-1002 approved!");
  },
  testId: "approve-purchase-order-card-example",
};
