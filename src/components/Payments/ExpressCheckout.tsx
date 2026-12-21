import { useEffect, useState, type CSSProperties } from "react";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import ExpandMoreOutlinedIcon from "@mui/icons-material/ExpandMoreOutlined";
import { StorefrontPaymentAndBilling, type StorefrontPaymentAndBillingProps } from "./StorefrontPaymentAndBilling";
import type {
  ExpressCheckoutConfiguration,
  ExpressPaymentProvider,
} from "./utils/paymentGatewayConfiguration";
import type {
  StorefrontSavedPaymentMethodCardData,
  StorefrontSavedPaymentMethodCardLabels,
} from "../OrderAndShipments/StorefrontSavedPaymentMethodCard";
import { CARD_BRAND_LABELS, CardBrandIcon, type CardBrand } from "../OrderAndShipments/CardBrand";
import styles from "../../styles/payments.module.scss";
import type { GooglePayConfiguration, PayPalConfiguration, RazorpayConfiguration } from "../../thirdPartyIntegrations";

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

const getSavedPaymentMethodId = (method: StorefrontSavedPaymentMethodCardData): number | string => (
  method.savedPaymentMethodId ?? method.id ?? `${method.cardBrand ?? "card"}-${method.last4}`
);

function SavedPaymentMethodOption({
  method,
  labels,
  selected,
  onSelect,
}: {
  method: StorefrontSavedPaymentMethodCardData;
  labels: StorefrontSavedPaymentMethodCardLabels;
  selected: boolean;
  onSelect: () => void;
}): JSX.Element {
  const [expanded, setExpanded] = useState(false);
  const rawBrand = (method.cardBrand ?? "OTHER").toUpperCase() as CardBrand;
  const brand: CardBrand = CARD_BRAND_LABELS[rawBrand] ? rawBrand : "OTHER";
  const expiry = [
    method.expiryMonth ? String(method.expiryMonth).padStart(2, "0") : undefined,
    method.expiryYear ? String(method.expiryYear).slice(-2) : undefined,
  ].filter(Boolean).join("/") || "—";
  const address = method.billingAddress ?? {};
  const locality = [address.city, address.region, address.postalCode].filter(Boolean).join(", ");
  const addressLines = [
    address.name ?? method.cardholderName,
    address.company,
    address.line1,
    address.line2,
    locality,
    address.country,
  ].filter((line): line is string => Boolean(line?.trim()));
  const hasBillingAddress = addressLines.length > 0;
  const billingDetailsId = `saved-payment-address-${getSavedPaymentMethodId(method)}`;

  return (
    <div className={styles.savedPaymentMethodOption} data-selected={selected}>
      <button
        type="button"
        className={styles.savedPaymentMethodSelect}
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
      >
        <span className={styles.savedPaymentMethodRadio} aria-hidden="true">
          {selected && <span />}
        </span>
        <span className={styles.savedPaymentMethodIcon}>
          <CardBrandIcon brand={brand} compact />
        </span>
        <span className={styles.savedPaymentMethodSummary}>
          <span className={styles.savedPaymentMethodTitle}>
            <strong>{labels.brandNames[brand] ?? CARD_BRAND_LABELS[brand]}</strong>
            <span>ending in {method.last4}</span>
          </span>
          <span className={styles.savedPaymentMethodMeta}>
            <span>{method.cardholderName || labels.cardholderFallback}</span>
            <span aria-hidden="true">·</span>
            <span>{labels.expiresLabel} {expiry}</span>
          </span>
        </span>
        {method.isDefault && <span className={styles.savedPaymentMethodDefault}>{labels.defaultBadge}</span>}
      </button>
      {hasBillingAddress && (
        <>
          <button
            type="button"
            className={styles.savedPaymentMethodExpand}
            aria-expanded={expanded}
            aria-controls={billingDetailsId}
            onClick={() => setExpanded((current) => !current)}
          >
            <span>{labels.billingAddressLabel}</span>
            <ExpandMoreOutlinedIcon className={expanded ? styles.savedPaymentMethodExpandIconOpen : undefined} />
          </button>
          {expanded && (
            <div id={billingDetailsId} className={styles.savedPaymentMethodAddress}>
              {addressLines.map((line, index) => <span key={`${index}-${line}`}>{line}</span>)}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export interface ExpressCheckoutProps {
  visible?: boolean;
  showCard?: boolean;
  showGooglePay?: boolean;
  showPaypal?: boolean;
  showRazorpay?: boolean;
  googlePay?: Partial<GooglePayConfiguration>;
  paypal?: Partial<PayPalConfiguration>;
  razorpay?: Partial<RazorpayConfiguration>;
  savedPaymentMethods?: StorefrontSavedPaymentMethodCardData[];
  savedPaymentMethodLabels?: StorefrontSavedPaymentMethodCardLabels;
  selectedSavedPaymentMethodId?: number | string | null;
  defaultSavedPaymentMethodId?: number | string;
  onSelectSavedPaymentMethod?: (method: StorefrontSavedPaymentMethodCardData) => void;
  onPaymentMethodChange?: (method: StorefrontSavedPaymentMethodCardData | null) => void;
  paymentAndBilling?: StorefrontPaymentAndBillingProps;
  onPay?: (
    provider: ExpressPaymentProvider,
    configuration: ExpressCheckoutConfiguration,
  ) => void | Promise<void>;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

/** Saved payment method selection and the new-card form. */
export function ExpressCheckout({
  visible = true,
  showCard = true,
  savedPaymentMethods,
  savedPaymentMethodLabels,
  selectedSavedPaymentMethodId,
  defaultSavedPaymentMethodId,
  onSelectSavedPaymentMethod,
  onPaymentMethodChange,
  paymentAndBilling,
  className,
  style,
  testId = "express-checkout",
}: ExpressCheckoutProps): JSX.Element | null {
  const initialDefaultMethod = savedPaymentMethods?.find((method) => method.isDefault) ?? savedPaymentMethods?.[0];
  const [internalSelectedSavedPaymentMethodId, setInternalSelectedSavedPaymentMethodId] = useState<number | string | null | undefined>(
    () => defaultSavedPaymentMethodId ?? (initialDefaultMethod ? getSavedPaymentMethodId(initialDefaultMethod) : undefined),
  );
  useEffect(() => {
    if (selectedSavedPaymentMethodId !== undefined) return;
    const defaultMethod = savedPaymentMethods?.find((method) => method.isDefault) ?? savedPaymentMethods?.[0];
    const nextId = defaultSavedPaymentMethodId ?? (defaultMethod ? getSavedPaymentMethodId(defaultMethod) : undefined);
    setInternalSelectedSavedPaymentMethodId((current) => {
      if (current === null) return null;
      const currentStillExists = savedPaymentMethods?.some((method) => (
        String(getSavedPaymentMethodId(method)) === String(current)
      ));
      return currentStillExists ? current : nextId;
    });
  }, [defaultSavedPaymentMethodId, savedPaymentMethods, selectedSavedPaymentMethodId]);
  if (!visible) return null;
  const activeSavedPaymentMethodId = selectedSavedPaymentMethodId === undefined ? internalSelectedSavedPaymentMethodId : selectedSavedPaymentMethodId;
  const handleSavedPaymentMethodSelect = (method: StorefrontSavedPaymentMethodCardData): void => {
    const methodId = getSavedPaymentMethodId(method);
    if (selectedSavedPaymentMethodId === undefined) setInternalSelectedSavedPaymentMethodId(methodId);
    const safeMethod = { ...method, cardNumber: undefined };
    onSelectSavedPaymentMethod?.(safeMethod);
    onPaymentMethodChange?.(safeMethod);
  };

  return (
    <div className={`${showCard ? styles.card : ""} ${className ?? ""}`.trim()} style={style} data-testid={testId} data-test-id={testId}>
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>
          <CreditCardOutlinedIcon /> Express Checkout
        </h3>
        <p className={styles.cardSubtitle}>Choose a saved card or enter a new one.</p>
      </div>

      <div role="radiogroup" aria-label="Payment method">
      {savedPaymentMethods && savedPaymentMethods.length > 0 && (
        <section className={styles.savedPaymentMethods} aria-label="Saved cards">
          <div className={styles.savedPaymentMethodsHeader}>
            <h4>Saved cards</h4>
            <p>Select a saved card to reuse it at checkout.</p>
          </div>
          <div className={styles.savedPaymentMethodsGrid}>
            {savedPaymentMethods.map((method) => {
              const methodId = getSavedPaymentMethodId(method);
              return (
                <SavedPaymentMethodOption
                  key={methodId}
                  labels={savedPaymentMethodLabels ?? defaultSavedPaymentMethodLabels}
                  method={method}
                  selected={String(methodId) === String(activeSavedPaymentMethodId)}
                  onSelect={() => handleSavedPaymentMethodSelect(method)}
                />
              );
            })}
          </div>
        </section>
      )}
      {paymentAndBilling && <div className={styles.newPaymentMethod}>
        <button type="button" className={styles.newPaymentMethodButton} role="radio" aria-checked={activeSavedPaymentMethodId == null} onClick={() => {
          if (selectedSavedPaymentMethodId === undefined) setInternalSelectedSavedPaymentMethodId(null);
          onPaymentMethodChange?.(null);
        }}>＋ Use a new card</button>
        {activeSavedPaymentMethodId == null && <StorefrontPaymentAndBilling {...paymentAndBilling} showCard={false} />}
      </div>}
      </div>
    </div>
  );
}
