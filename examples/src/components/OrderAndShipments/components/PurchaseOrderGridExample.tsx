import { useEffect, useState } from "react";
import { PurchaseOrderGrid, toast, type PurchaseOrderGridProps } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { loadQaPaymentGatewayConfiguration } from "../../Payments/qaPaymentGatewayConfiguration";
import { sampleSavedCards, sampleSavedPaymentMethodLabels } from "../../Payments/data/storefrontsavedpaymentmethodcard-data";
import { purchaseOrderGridProps } from "../data/purchaseordergrid-data";

export default function PurchaseOrderGridExample(): JSX.Element {
  const [expressCheckout, setExpressCheckout] = useState<PurchaseOrderGridProps["expressCheckout"]>();

  useEffect(() => {
    let active = true;
    void loadQaPaymentGatewayConfiguration().then((config) => {
      if (!active) return;
      setExpressCheckout({
        ...config,
        savedPaymentMethods: sampleSavedCards.slice(0, 5),
        savedPaymentMethodLabels: sampleSavedPaymentMethodLabels,
        onSelectSavedPaymentMethod: (method) => {
          logToShowcaseConsole(`[PurchaseOrderGrid] selectSavedPaymentMethod: *${method.last4}`);
          toast.info(`Selected saved card ending in ${method.last4}`);
        },
      });
    });
    return () => {
      active = false;
    };
  }, []);

  return <PurchaseOrderGrid {...purchaseOrderGridProps} expressCheckout={expressCheckout} />;
}
