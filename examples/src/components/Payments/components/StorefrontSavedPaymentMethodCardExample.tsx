import { useState } from "react";
import { StorefrontSavedPaymentMethodCard } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleSavedCards,
  sampleSavedPaymentMethodLabels,
  type ExampleSavedPaymentMethod,
} from "../data/storefrontsavedpaymentmethodcard-data";

export default function StorefrontSavedPaymentMethodCardExample(): JSX.Element {
  const [methods, setMethods] = useState<ExampleSavedPaymentMethod[]>(sampleSavedCards);

  return (
    <div style={{ width: "100%" }}>
      <StorefrontSavedPaymentMethodCard
        labels={sampleSavedPaymentMethodLabels}
        methods={methods}
        onEdit={(selected) =>
          logToShowcaseConsole(
            `[StorefrontSavedPaymentMethodCard] onEdit: *${selected.last4} (${selected.cardholderName ?? ""})`,
          )
        }
        onMakeDefault={(selected) => {
          const selectedId = (selected as ExampleSavedPaymentMethod).savedPaymentMethodId;
          setMethods((current) =>
            current.map((method) => ({
              ...method,
              isDefault: method.savedPaymentMethodId === selectedId,
            })),
          );
          logToShowcaseConsole(`[StorefrontSavedPaymentMethodCard] onMakeDefault: *${selected.last4}`);
        }}
        onRemove={(selected) => {
          const selectedId = (selected as ExampleSavedPaymentMethod).savedPaymentMethodId;
          setMethods((current) => current.filter((method) => method.savedPaymentMethodId !== selectedId));
          logToShowcaseConsole(`[StorefrontSavedPaymentMethodCard] onRemove: *${selected.last4}`);
        }}
      />
    </div>
  );
}
