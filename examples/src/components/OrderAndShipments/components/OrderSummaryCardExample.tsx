import { OrderSummaryCard } from "@simplishelf/opscards";
import { orderSummaryCardProps } from "../data";

export default function OrderSummaryCardExample(): JSX.Element {
  return <OrderSummaryCard {...orderSummaryCardProps} />;
}
