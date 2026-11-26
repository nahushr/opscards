import { useState } from "react";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import { ViewPaymentDetails } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleViewPaymentRecord,
  sampleViewRefundRecord,
} from "../data/viewpaymentdetails-data";

export default function ViewPaymentDetailsExample(): JSX.Element {
  const [view, setView] = useState<"payment" | "refund">("payment");

  return (
    <div
      style={{ width: "100%", minWidth: 0 }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[ViewPaymentDetails] click: "${text}"`);
      }}
    >
      <Tabs
        value={view}
        onChange={(_, next: "payment" | "refund") => {
          setView(next);
          logToShowcaseConsole(`[ViewPaymentDetails] tabChange: ${next}`);
        }}
        aria-label="Payment example views"
        sx={{ marginBottom: 3 }}
      >
        <Tab value="payment" label="Payment" />
        <Tab value="refund" label="Refund" />
      </Tabs>
      <ViewPaymentDetails
        data={view === "payment" ? sampleViewPaymentRecord : sampleViewRefundRecord}
        icons={{
          payment: "payment",
          customer: "person",
          refund: "receipt",
          method: "payment",
          notes: "notes",
          audit: "history",
        }}
      />
    </div>
  );
}
