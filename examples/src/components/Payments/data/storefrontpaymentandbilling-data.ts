import type { BillingAddressInfo } from "@simplishelf/opscards";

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
