import { RejectPurchaseOrderCard } from "@simplishelf/opscards";
import { rejectPurchaseOrderCardProps } from "../data";

export default function RejectPurchaseOrderCardExample(): JSX.Element {
  return <RejectPurchaseOrderCard {...rejectPurchaseOrderCardProps} />;
}
