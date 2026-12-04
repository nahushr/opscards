import type { BillingAddressInfo, StorefrontPaymentAndBillingProps } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const samplePaymentAndBillingInitialState = {
  cardholderName: "Alex Vance",
  cardNumber: "4111 1111 1111 1111",
  expiry: "10/28",
  cvv: "382",
  saveCard: true,
  sameAsShipping: true,
  billingAddress: {
    firstName: "Alex",
    lastName: "Vance",
    streetAddress: "400 Congress Avenue",
    streetAddress2: "Suite 1400",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
  } satisfies BillingAddressInfo,
};

export type PaymentAndBillingState = Omit<typeof samplePaymentAndBillingInitialState, "billingAddress"> & {
  billingAddress: BillingAddressInfo;
};

export const createStorefrontPaymentAndBillingProps = (
  state: PaymentAndBillingState,
  update: <K extends keyof PaymentAndBillingState>(field: K, value: PaymentAndBillingState[K]) => void,
): StorefrontPaymentAndBillingProps => ({
  ...state,
  testId: "storefront-payment-and-billing-example",
  showSecureBadge: true,
  onCardholderNameChange: (value) => {
    update("cardholderName", value);
    logToShowcaseConsole(`[StorefrontPaymentAndBilling] cardholderNameChange: "${value}"`);
  },
  onCardNumberChange: (value) => {
    update("cardNumber", value);
    logToShowcaseConsole(`[StorefrontPaymentAndBilling] cardNumberChange: length=${value.length}`);
  },
  onExpiryChange: (value) => {
    update("expiry", value);
    logToShowcaseConsole(`[StorefrontPaymentAndBilling] expiryChange: "${value}"`);
  },
  onCvvChange: (value) => {
    update("cvv", value);
    logToShowcaseConsole(`[StorefrontPaymentAndBilling] cvvChange: length=${value.length}`);
  },
  onSaveCardChange: (value) => {
    update("saveCard", value);
    logToShowcaseConsole(`[StorefrontPaymentAndBilling] saveCardChange: ${value}`);
  },
  onSameAsShippingChange: (value) => {
    update("sameAsShipping", value);
    logToShowcaseConsole(`[StorefrontPaymentAndBilling] sameAsShippingChange: ${value}`);
  },
  onBillingAddressChange: (value) => {
    update("billingAddress", value);
    logToShowcaseConsole(value, "[StorefrontPaymentAndBilling] billingAddressChange");
  },
});

const previewUpdate = <K extends keyof PaymentAndBillingState>(field: K, value: PaymentAndBillingState[K]): void => {
  logToShowcaseConsole({ field, value }, "[StorefrontPaymentAndBilling] change");
};
export const storefrontPaymentAndBillingProps = createStorefrontPaymentAndBillingProps(
  samplePaymentAndBillingInitialState as PaymentAndBillingState,
  previewUpdate,
);
