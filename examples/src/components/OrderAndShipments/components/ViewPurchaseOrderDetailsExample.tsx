import { ViewPurchaseOrderDetails } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductRows,
} from "../../FulfillmentCenters/data/pickuplocationgrid-data";
import { samplePurchaseOrderDetailsData } from "../data/viewpurchaseorderdetails-data";

export default function ViewPurchaseOrderDetailsExample(): JSX.Element {
  return (
    <div
      style={{ width: "100%" }}
      onClickCapture={(e) => {
        const text = (e.target as HTMLElement)?.innerText?.trim().slice(0, 60);
        if (text) logToShowcaseConsole(`[ViewPurchaseOrderDetails] click: "${text}"`);
      }}
    >
      <ViewPurchaseOrderDetails
        data={samplePurchaseOrderDetailsData}
        icons={{
          details: "inventory",
          delivery: "location",
          products: "sell",
          shipments: "shipping",
          financials: "payment",
          lead: "person",
          attachments: "description",
          notes: "notes",
          audit: "history",
        }}
        productGrid={{
          ...pickupLocationInventoryProductGridOptions,
          rows: pickupLocationInventoryProductRows,
        }}
        testId="view-purchase-order-details-example"
      />
    </div>
  );
}
