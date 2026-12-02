import { OrderGrid } from "@simplishelf/opscards";
import { orderGridProps } from "../data/ordergrid-data";

export default function OrderGridExample(): JSX.Element {
  return <OrderGrid {...orderGridProps} />;
}
