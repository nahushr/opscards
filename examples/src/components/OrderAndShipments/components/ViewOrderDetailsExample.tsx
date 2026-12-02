import { ViewOrderDetails } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleOrderDetailsData } from "../data/vieworderdetails-data";

export default function ViewOrderDetailsExample(): JSX.Element {
  return (
    <div
      style={{ width: "100%" }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[ViewOrderDetails] click: "${text}"`);
      }}
    >
      <ViewOrderDetails
        data={sampleOrderDetailsData}
        icons={{
          details: "receipt",
          customer: "person",
          items: "inventory",
          shipments: "shipping",
          financials: "payment",
          audit: "history",
        }}
        testId="view-order-details-example"
      />
    </div>
  );
}
