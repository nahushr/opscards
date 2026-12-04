import { PaymentsGrid } from "@simplishelf/opscards";
import { paymentsGridProps } from "../data/paymentsgrid-data";

export default function PaymentsGridExample(): JSX.Element {
  return <PaymentsGrid {...paymentsGridProps} />;
}
