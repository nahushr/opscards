import { PaymentCompletedCard } from "@simplishelf/opscards";
import { paymentCompletedCardProps } from "../data";

export default function PaymentCompletedCardExample(): JSX.Element {
  return <PaymentCompletedCard {...paymentCompletedCardProps} />;
}
