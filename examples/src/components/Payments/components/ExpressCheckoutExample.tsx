import { useState } from "react";
import { ExpressCheckout, toast, type BillingAddressInfo } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleExpressCheckoutData } from "../data/expresscheckout-data";

export default function ExpressCheckoutExample(): JSX.Element {
  const [cardholderName, setCardholderName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [saveCard, setSaveCard] = useState(false);
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billingAddress, setBillingAddress] = useState<BillingAddressInfo>({
    firstName: "",
    lastName: "",
    streetAddress: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States",
  });

  return (
    <ExpressCheckout
      savedPaymentMethods={sampleExpressCheckoutData.savedPaymentMethods}
      savedPaymentMethodLabels={sampleExpressCheckoutData.savedPaymentMethodLabels}
      onSelectSavedPaymentMethod={(method) => {
        logToShowcaseConsole(`[ExpressCheckout] selectSavedPaymentMethod: *${method.last4}`);
        toast.info(`Selected saved card ending in ${method.last4}.`);
      }}
      onPaymentMethodChange={(method) =>
        logToShowcaseConsole(`[ExpressCheckout] paymentMethodChange: ${method ? `card *${method.last4}` : "new card"}`)
      }
      paymentAndBilling={{
        cardholderName,
        onCardholderNameChange: (v) => {
          setCardholderName(v);
          logToShowcaseConsole(`[ExpressCheckout] cardholderNameChange: "${v}"`);
        },
        cardNumber,
        onCardNumberChange: (v) => {
          setCardNumber(v);
          logToShowcaseConsole(`[ExpressCheckout] cardNumberChange: length=${v.length}`);
        },
        expiry,
        onExpiryChange: (v) => {
          setExpiry(v);
          logToShowcaseConsole(`[ExpressCheckout] expiryChange: "${v}"`);
        },
        cvv,
        onCvvChange: (v) => {
          setCvv(v);
          logToShowcaseConsole(`[ExpressCheckout] cvvChange: length=${v.length}`);
        },
        saveCard,
        onSaveCardChange: (v) => {
          setSaveCard(v);
          logToShowcaseConsole(`[ExpressCheckout] saveCardChange: ${v}`);
        },
        sameAsShipping,
        onSameAsShippingChange: (v) => {
          setSameAsShipping(v);
          logToShowcaseConsole(`[ExpressCheckout] sameAsShippingChange: ${v}`);
        },
        billingAddress,
        onBillingAddressChange: (addr) => {
          setBillingAddress(addr);
          logToShowcaseConsole(addr, "[ExpressCheckout] billingAddressChange");
        },
      }}
    />
  );
}
