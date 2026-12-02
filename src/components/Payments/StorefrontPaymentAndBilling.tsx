import React, { useMemo } from "react";
import {
  TextFieldInput,
  SelectInput,
  CheckboxInput,
} from "@simplishelf/polyform";
import { InteractiveCreditCard, detectCardNetwork } from "./InteractiveCreditCard";
import { formatCardNumber } from "../OrderAndShipments/CardBrand";
import styles from "../../styles/payments.module.scss";

export interface BillingAddressInfo {
  firstName: string;
  lastName: string;
  streetAddress: string;
  streetAddress2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface StorefrontPaymentAndBillingProps {
  cardholderName: string;
  onCardholderNameChange: (val: string) => void;
  cardNumber: string;
  onCardNumberChange: (val: string) => void;
  expiry: string;
  onExpiryChange: (val: string) => void;
  cvv: string;
  onCvvChange: (val: string) => void;
  saveCard: boolean;
  onSaveCardChange: (val: boolean) => void;
  sameAsShipping: boolean;
  onSameAsShippingChange: (val: boolean) => void;
  billingAddress: BillingAddressInfo;
  onBillingAddressChange: (val: BillingAddressInfo) => void;
  showCard?: boolean;
  /** Optional custom section eyebrow (default: omitted) */
  eyebrow?: React.ReactNode;
  /** Optional custom section title (default: omitted) */
  title?: React.ReactNode;
  /** Optional custom section description (default: omitted) */
  description?: React.ReactNode;
  /** Whether to render the encrypted checkout badge (default: false) */
  showSecureBadge?: boolean;
  className?: string;
  style?: React.CSSProperties;
  testId?: string;
}

const COUNTRY_OPTIONS = [
  { value: "United States", label: "United States" },
  { value: "Canada", label: "Canada" },
  { value: "United Kingdom", label: "United Kingdom" },
  { value: "Australia", label: "Australia" },
];

/**
 * StorefrontPaymentAndBilling
 * Dedicated component rendering the interactive credit card visualizer,
 * Polyform credit card inputs, save card options, and billing address section.
 */
export const StorefrontPaymentAndBilling: React.FC<StorefrontPaymentAndBillingProps> = ({
  cardholderName,
  onCardholderNameChange,
  cardNumber,
  onCardNumberChange,
  expiry,
  onExpiryChange,
  cvv,
  onCvvChange,
  saveCard,
  onSaveCardChange,
  sameAsShipping,
  onSameAsShippingChange,
  billingAddress,
  onBillingAddressChange,
  showCard = true,
  eyebrow,
  title,
  description,
  showSecureBadge = false,
  className = "",
  style,
  testId = "storefront-payment-and-billing",
}) => {
  const network = useMemo(() => detectCardNetwork(cardNumber), [cardNumber]);

  const networkLabel = useMemo(() => {
    switch (network) {
      case "visa":
        return "Visa";
      case "mastercard":
        return "Mastercard";
      case "amex":
        return "Amex";
      case "discover":
        return "Discover";
      default:
        return "Card";
    }
  }, [network]);

  const handleCardNumberInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    onCardNumberChange(formatted);
  };

  const handleExpiryInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "").slice(0, 4);
    if (val.length >= 3) {
      val = `${val.slice(0, 2)}/${val.slice(2)}`;
    }
    onExpiryChange(val);
  };

  const cardSectionClassName = showCard ? styles.cardSection : styles.cardSectionEmbedded;
  const hasHeaderContent = Boolean(eyebrow || title || description);
  const shouldShowHeader = hasHeaderContent || showSecureBadge;

  return (
    <div className={`${styles.container} ${className}`.trim()} style={style} data-testid={testId} data-test-id={testId}>
      <section
        className={cardSectionClassName}
        aria-label={!title ? "Payment details" : undefined}
        aria-labelledby={title ? "payment-card-details-title" : undefined}
      >
        {shouldShowHeader && (
          <div
            className={styles.cardSectionHeader}
            style={!hasHeaderContent ? { justifyContent: "flex-end" } : undefined}
          >
            {hasHeaderContent && (
              <div>
                {eyebrow && <div className={styles.cardSectionEyebrow}>{eyebrow}</div>}
                {title && (
                  <h3 className={styles.cardSectionTitle} id="payment-card-details-title">
                    {title}
                  </h3>
                )}
                {description && <p className={styles.cardSectionDescription}>{description}</p>}
              </div>
            )}
            {showSecureBadge && (
              <div className={styles.secureBadge}>
                <svg
                  aria-hidden="true"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="4" y="10" width="16" height="11" rx="2" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>
                Secure
              </div>
            )}
          </div>
        )}

        {/* Interactive Virtual Credit Card Visualizer */}
        <InteractiveCreditCard
          cardNumber={cardNumber}
          cardholderName={cardholderName}
          expiry={expiry}
          cvv={cvv}
        />

        {/* Polyform Card Inputs */}
        <div className={styles.inputsContainer}>
          <div>
            <TextFieldInput
              label="Name on card"
              required
              fullWidth
              variant="outlined"
              size="small"
              placeholder="Jane Doe"
              value={cardholderName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => onCardholderNameChange(e.target.value)}
            />
          </div>

          <div className={styles.cardNumberWrap}>
            <TextFieldInput
              label="Card number"
              required
              fullWidth
              variant="outlined"
              size="small"
              placeholder="4111 •••• •••• 1111"
              value={cardNumber}
              onChange={handleCardNumberInput}
              inputProps={{ maxLength: 19 }}
            />
            <div className={styles.brandIndicator}>{networkLabel}</div>
          </div>

          <div className={styles.inputGridRow}>
            <TextFieldInput
              label="Expiration (MM/YY)"
              required
              fullWidth
              variant="outlined"
              size="small"
              placeholder="MM/YY"
              value={expiry}
              onChange={handleExpiryInput}
              inputProps={{ maxLength: 5 }}
            />

            <TextFieldInput
              label="Security code (CVC)"
              required
              fullWidth
              type="password"
              variant="outlined"
              size="small"
              placeholder="123"
              value={cvv}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                onCvvChange(e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              inputProps={{ maxLength: 4 }}
            />
          </div>

          <div className={styles.checkboxContainer}>
            <CheckboxInput
              label="Save this card securely for future purchases"
              checked={saveCard}
              onChange={(checked) => onSaveCardChange(checked)}
            />
          </div>
        </div>

      {/* Billing Address Section */}
      <div className={styles.billingSection}>
        <CheckboxInput
          label="Billing address is the same as shipping address"
          checked={sameAsShipping}
          onChange={(checked) => onSameAsShippingChange(checked)}
        />

        {!sameAsShipping && (
          <div className={styles.billingFields}>
            <div className={styles.billingTitle}>Billing Details</div>

            <div className={styles.inputGridRow}>
              <TextFieldInput
                label="First name"
                required
                fullWidth
                variant="outlined"
                size="small"
                value={billingAddress.firstName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  onBillingAddressChange({ ...billingAddress, firstName: e.target.value })
                }
              />
              <TextFieldInput
                label="Last name"
                required
                fullWidth
                variant="outlined"
                size="small"
                value={billingAddress.lastName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  onBillingAddressChange({ ...billingAddress, lastName: e.target.value })
                }
              />
            </div>

            <TextFieldInput
              label="Street address"
              required
              fullWidth
              variant="outlined"
              size="small"
              placeholder="1234 Billing Way"
              value={billingAddress.streetAddress}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                onBillingAddressChange({ ...billingAddress, streetAddress: e.target.value })
              }
            />

            <TextFieldInput
              label="Apartment, suite, unit (optional)"
              fullWidth
              variant="outlined"
              size="small"
              placeholder="Apt 4B or Suite 200"
              value={billingAddress.streetAddress2 ?? ""}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                onBillingAddressChange({ ...billingAddress, streetAddress2: e.target.value })
              }
            />

            <div className={styles.inputGridRow}>
              <TextFieldInput
                label="City"
                required
                fullWidth
                variant="outlined"
                size="small"
                value={billingAddress.city}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  onBillingAddressChange({ ...billingAddress, city: e.target.value })
                }
              />
              <TextFieldInput
                label="State / Province"
                required
                fullWidth
                variant="outlined"
                size="small"
                value={billingAddress.state}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  onBillingAddressChange({ ...billingAddress, state: e.target.value })
                }
              />
            </div>

            <div className={styles.inputGridRow}>
              <TextFieldInput
                label="Postal Code / ZIP"
                required
                fullWidth
                variant="outlined"
                size="small"
                value={billingAddress.postalCode}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  onBillingAddressChange({ ...billingAddress, postalCode: e.target.value })
                }
              />
              <SelectInput
                label="Country"
                required
                fullWidth
                variant="outlined"
                size="small"
                options={COUNTRY_OPTIONS}
                value={billingAddress.country}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  onBillingAddressChange({ ...billingAddress, country: e.target.value })
                }
              />
            </div>
          </div>
        )}
      </div>
      </section>
    </div>
  );
};
