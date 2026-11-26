import { useState } from "react";
import { StorefrontPaymentAndBilling, type BillingAddressInfo } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { samplePaymentAndBillingInitialState } from "../data/storefrontpaymentandbilling-data";

export default function StorefrontPaymentAndBillingExample(): JSX.Element {
  const [cardholderName, setCardholderName] = useState(samplePaymentAndBillingInitialState.cardholderName);
  const [cardNumber, setCardNumber] = useState(samplePaymentAndBillingInitialState.cardNumber);
  const [expiry, setExpiry] = useState(samplePaymentAndBillingInitialState.expiry);
  const [cvv, setCvv] = useState(samplePaymentAndBillingInitialState.cvv);
  const [saveCard, setSaveCard] = useState(samplePaymentAndBillingInitialState.saveCard);
  const [sameAsShipping, setSameAsShipping] = useState(samplePaymentAndBillingInitialState.sameAsShipping);
  const [billingAddress, setBillingAddress] = useState<BillingAddressInfo>(
    samplePaymentAndBillingInitialState.billingAddress,
  );

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "20px 0" }}>
      <StorefrontPaymentAndBilling
        cardNumber={cardNumber}
        onCardNumberChange={(v) => {
          setCardNumber(v);
          logToShowcaseConsole(`[StorefrontPaymentAndBilling] cardNumberChange: length=${v.length}`);
        }}
        cardholderName={cardholderName}
        onCardholderNameChange={(v) => {
          setCardholderName(v);
          logToShowcaseConsole(`[StorefrontPaymentAndBilling] cardholderNameChange: "${v}"`);
        }}
        expiry={expiry}
        onExpiryChange={(v) => {
          setExpiry(v);
          logToShowcaseConsole(`[StorefrontPaymentAndBilling] expiryChange: "${v}"`);
        }}
        cvv={cvv}
        onCvvChange={(v) => {
          setCvv(v);
          logToShowcaseConsole(`[StorefrontPaymentAndBilling] cvvChange: length=${v.length}`);
        }}
        saveCard={saveCard}
        onSaveCardChange={(v) => {
          setSaveCard(v);
          logToShowcaseConsole(`[StorefrontPaymentAndBilling] saveCardChange: ${v}`);
        }}
        sameAsShipping={sameAsShipping}
        onSameAsShippingChange={(v) => {
          setSameAsShipping(v);
          logToShowcaseConsole(`[StorefrontPaymentAndBilling] sameAsShippingChange: ${v}`);
        }}
        billingAddress={billingAddress}
        onBillingAddressChange={(addr) => {
          setBillingAddress(addr);
          logToShowcaseConsole(addr, "[StorefrontPaymentAndBilling] billingAddressChange");
        }}
      />
    </div>
  );
}
