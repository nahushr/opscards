import { PurchaseOrderGrid } from "@simplishelf/opscards";
import { purchaseOrderGridProps } from "../data/purchaseordergrid-data";

export default function PurchaseOrderGridExample(): JSX.Element {
  return <PurchaseOrderGrid {...purchaseOrderGridProps} />;
}
