import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import type { GridValidRowModel } from "@mui/x-data-grid";
import { PaymentsGrid, ViewPaymentDetails, toast, type ViewPaymentData } from "@simplishelf/opscards";
import { mockPaymentService } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { paymentsGridProps } from "../data/paymentsgrid-data";

export default function PaymentsGridExample(): JSX.Element {
  const [viewPayment, setViewPayment] = useState<ViewPaymentData | null>(null);

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <PaymentsGrid
        {...paymentsGridProps}
        onView={(paymentId) => {
          const found = mockPaymentService
            .getAllRowsSnapshot()
            .find((r) => r.id === paymentId || r.paymentId === paymentId) as ViewPaymentData | undefined;
          if (found) setViewPayment(found);
          logToShowcaseConsole(`[PaymentsGrid] onView: paymentId=${String(paymentId)}`);
        }}
        onAction={({ action, row }: { action: string; row: GridValidRowModel }) => {
          logToShowcaseConsole(`[PaymentsGrid] rowAction: ${action} on row ${String(row.id)}`);
          if (action === "view") {
            setViewPayment(row as unknown as ViewPaymentData);
            return;
          }
          toast.info(`Payment action "${action}" on #${String(row.id)}`);
        }}
      />
      <Dialog open={Boolean(viewPayment)} onClose={() => setViewPayment(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          Payment Details
          <IconButton aria-label="Close payment details" onClick={() => setViewPayment(null)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>{viewPayment && <ViewPaymentDetails data={viewPayment} />}</DialogContent>
      </Dialog>
    </div>
  );
}
