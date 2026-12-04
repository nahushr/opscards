import { useState } from "react";
import { StorefrontPaymentAndBilling } from "@simplishelf/opscards";
import { createStorefrontPaymentAndBillingProps, samplePaymentAndBillingInitialState, type PaymentAndBillingState } from "../data";

export default function StorefrontPaymentAndBillingExample(): JSX.Element {
  const [state, setState] = useState<PaymentAndBillingState>(samplePaymentAndBillingInitialState);
  const update = <K extends keyof PaymentAndBillingState>(field: K, value: PaymentAndBillingState[K]): void =>
    setState((current) => ({ ...current, [field]: value }));
  return <StorefrontPaymentAndBilling {...createStorefrontPaymentAndBillingProps(state, update)} />;
}
