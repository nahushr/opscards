import { useState } from "react";
import { AppButton, PaymentCompletedModal } from "@simplishelf/opscards";
import { paymentCompletedModalProps } from "../data";

export default function PaymentCompletedModalExample(): JSX.Element {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <AppButton
        variant="contained"
        onClick={() => setOpen(true)}
        sx={{
          backgroundColor: "#087d70 !important",
          color: "#ffffff !important",
          textTransform: "none",
          fontWeight: 700,
          borderRadius: "8px",
        }}
      >
        Preview Payment Completed Modal
      </AppButton>
      <PaymentCompletedModal
        {...paymentCompletedModalProps}
        open={open}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}
