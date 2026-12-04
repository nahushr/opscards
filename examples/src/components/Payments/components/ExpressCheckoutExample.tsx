import { ExpressCheckout } from "@simplishelf/opscards";
import { expressCheckoutProps } from "../data";

export default function ExpressCheckoutExample(): JSX.Element {
  return <ExpressCheckout {...expressCheckoutProps} />;
}
