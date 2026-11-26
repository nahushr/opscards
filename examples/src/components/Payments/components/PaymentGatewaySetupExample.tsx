import { useEffect, useState } from "react";
import { PaymentGatewaySetup, usePaymentGatewayConfiguration } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  loadQaPaymentGatewayConfiguration,
  type QaPaymentGatewayConfiguration,
} from "../qaPaymentGatewayConfiguration";

export default function PaymentGatewaySetupExample(): JSX.Element {
  const [initial, setInitial] = useState<QaPaymentGatewayConfiguration | null>(null);
  useEffect(() => {
    let active = true;
    void loadQaPaymentGatewayConfiguration().then((settings) => {
      if (active) setInitial(settings);
    });
    return () => {
      active = false;
    };
  }, []);

  const [configuration, setConfiguration] = usePaymentGatewayConfiguration(initial ?? undefined);
  if (!initial) return <p>Loading local QA gateway settings…</p>;

  return (
    <PaymentGatewaySetup
      configuration={configuration}
      onChange={(next) => {
        setConfiguration(next);
        logToShowcaseConsole(next, "[PaymentGatewaySetup] configurationChange");
      }}
    />
  );
}
