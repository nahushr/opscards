import { usePaymentGatewayConfiguration, PaymentGatewaySetup } from "@simplishelf/opscards";
import { createPaymentGatewaySetupProps, samplePaymentGatewayConfiguration } from "../data";

export default function PaymentGatewaySetupExample(): JSX.Element {
  const [configuration, setConfiguration] = usePaymentGatewayConfiguration(samplePaymentGatewayConfiguration);
  return <PaymentGatewaySetup {...createPaymentGatewaySetupProps(configuration, setConfiguration)} />;
}
