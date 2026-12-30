import type { ReactNode } from "react";

import {
  ExpressCheckout as PolyFormExpressCheckout,
  type ExpressCheckoutProps as PolyFormExpressCheckoutProps,
  type ExpressCheckoutSavedPaymentMethod,
} from "@simplishelf/polyform";
import {
  StorefrontPaymentAndBilling,
  type StorefrontPaymentAndBillingProps,
} from "./StorefrontPaymentAndBilling";
import type {
  StorefrontSavedPaymentMethodCardData,
  StorefrontSavedPaymentMethodCardLabels,
} from "../OrderAndShipments/StorefrontSavedPaymentMethodCard";
import type {
  ExpressCheckoutConfiguration,
  ExpressPaymentProvider,
} from "./utils/paymentGatewayConfiguration";
import type {
  GooglePayConfiguration,
  PayPalConfiguration,
  RazorpayConfiguration,
} from "../../integrations";

const defaultSavedPaymentMethodLabels: StorefrontSavedPaymentMethodCardLabels = {
  savedPaymentCard: "Saved payment card",
  defaultBadge: "Default",
  showCardNumber: "Show",
  hideCardNumber: "Hide",
  cardNumberToggleAriaTemplate: "{action} full card number",
  cardholderLabel: "Cardholder",
  cardholderFallback: "Cardholder",
  expiresLabel: "Expires",
  billingAddressLabel: "Billing address",
  billingAddressFallback: "Address on file",
  emailAriaTemplate: "Email {email}",
  callAriaTemplate: "Call {phone}",
  editAction: "Edit",
  editAriaTemplate: "Edit {brand} ending in {last4}",
  editDialogTitle: "Edit saved payment method",
  editDialogDescription: "Update card details and billing address for this saved payment method.",
  cancelEditAction: "Cancel",
  saveEditAction: "Save changes",
  defaultAction: "Default",
  defaultStateAriaTemplate: "Card ending in {last4} is the default payment method",
  makeDefaultAriaTemplate: "Make card ending in {last4} default",
  removeAction: "Remove",
  removingAction: "Removing…",
  removeAriaTemplate: "Remove card ending in {last4}",
  brandNames: {
    VISA: "Visa",
    MASTERCARD: "Mastercard",
    AMEX: "American Express",
    DISCOVER: "Discover",
    DINERS_CLUB: "Diners Club",
    JCB: "JCB",
    UNIONPAY: "UnionPay",
    MAESTRO: "Maestro",
    OTHER: "Card",
  },
};

export interface ExpressCheckoutProps extends Omit<
  PolyFormExpressCheckoutProps,
  | "savedPaymentMethods"
  | "savedPaymentMethodLabels"
  | "onSelectSavedPaymentMethod"
  | "onPaymentMethodChange"
  | "newPaymentMethodContent"
> {
  showGooglePay?: boolean;
  showPaypal?: boolean;
  showRazorpay?: boolean;
  googlePay?: Partial<GooglePayConfiguration>;
  paypal?: Partial<PayPalConfiguration>;
  razorpay?: Partial<RazorpayConfiguration>;
  savedPaymentMethods?: StorefrontSavedPaymentMethodCardData[];
  savedPaymentMethodLabels?: StorefrontSavedPaymentMethodCardLabels;
  onSelectSavedPaymentMethod?: (method: StorefrontSavedPaymentMethodCardData) => void;
  onPaymentMethodChange?: (method: StorefrontSavedPaymentMethodCardData | null) => void;
  paymentAndBilling?: StorefrontPaymentAndBillingProps;
  newPaymentMethodContent?: ReactNode;
  onPay?: (
    provider: ExpressPaymentProvider,
    configuration: ExpressCheckoutConfiguration,
  ) => void | Promise<void>;
}

const toStorefrontMethod = (
  method: ExpressCheckoutSavedPaymentMethod,
): StorefrontSavedPaymentMethodCardData => ({
  ...method,
  last4: method.last4 ?? "",
  cardNumber: undefined,
}) as StorefrontSavedPaymentMethodCardData;

const toPolyFormMethod = (
  { cardNumber, ...method }: StorefrontSavedPaymentMethodCardData,
): ExpressCheckoutSavedPaymentMethod => {
  // Saved-method presentation only needs token metadata; never pass a full number into PolyForm.
  void cardNumber;
  return method;
};

/**
 * OpsCards payment adapter. PolyForm owns saved-method selection and rendering;
 * OpsCards supplies its checkout copy and the application-owned billing form.
 */
export function ExpressCheckout({
  visible = true,
  showCard = true,
  heading = "Express Checkout",
  description = "Choose a saved card or enter a new one.",
  savedPaymentMethodsLabel = "Saved cards",
  savedPaymentMethods = [],
  savedPaymentMethodLabels = defaultSavedPaymentMethodLabels,
  selectedSavedPaymentMethodId,
  defaultSavedPaymentMethodId,
  onSelectSavedPaymentMethod,
  onPaymentMethodChange,
  paymentAndBilling,
  newPaymentMethodLabel = "Use a new card",
  newPaymentMethodContent,
  className,
  style,
  testId,
  children,
}: ExpressCheckoutProps): JSX.Element | null {
  const labels: NonNullable<PolyFormExpressCheckoutProps["savedPaymentMethodLabels"]> = {
    groupAriaLabel: "Payment method",
    savedPaymentMethodsAriaLabel: savedPaymentMethodLabels.savedPaymentCard,
    defaultBadge: savedPaymentMethodLabels.defaultBadge,
    cardholderFallback: savedPaymentMethodLabels.cardholderFallback,
    expiresLabel: savedPaymentMethodLabels.expiresLabel,
    billingAddressLabel: savedPaymentMethodLabels.billingAddressLabel,
    brandNames: savedPaymentMethodLabels.brandNames,
  };

  return (
    <PolyFormExpressCheckout
      visible={visible}
      showCard={showCard}
      heading={heading}
      description={description}
      savedPaymentMethodsLabel={savedPaymentMethodsLabel}
      savedPaymentMethods={savedPaymentMethods.map(toPolyFormMethod)}
      savedPaymentMethodLabels={labels}
      selectedSavedPaymentMethodId={selectedSavedPaymentMethodId}
      defaultSavedPaymentMethodId={defaultSavedPaymentMethodId}
      onSelectSavedPaymentMethod={(method) => onSelectSavedPaymentMethod?.(toStorefrontMethod(method))}
      onPaymentMethodChange={(method) => onPaymentMethodChange?.(method ? toStorefrontMethod(method) : null)}
      newPaymentMethodLabel={newPaymentMethodLabel}
      newPaymentMethodContent={paymentAndBilling
        ? <StorefrontPaymentAndBilling {...paymentAndBilling} showCard={false} />
        : newPaymentMethodContent}
      className={className}
      style={style}
      testId={testId}
    >
      {children}
    </PolyFormExpressCheckout>
  );
}
