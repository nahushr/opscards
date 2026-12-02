import React, { useMemo } from "react";
import styles from "../../styles/payments.module.scss";

export type DetectedCardNetwork = "visa" | "mastercard" | "amex" | "discover" | "generic";

export interface InteractiveCreditCardProps {
  cardNumber?: string;
  cardholderName?: string;
  expiry?: string;
  cvv?: string;
  className?: string;
  style?: React.CSSProperties;
  testId?: string;
}

/**
 * Normalizes input digits and detects the payment card brand network.
 */
export function detectCardNetwork(rawNumber: string): DetectedCardNetwork {
  const digits = rawNumber.replace(/\D/g, "");
  if (!digits) return "generic";
  if (/^4/.test(digits)) return "visa";
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) return "mastercard";
  if (/^3[47]/.test(digits)) return "amex";
  if (/^(6011|65|64[4-9])/.test(digits)) return "discover";
  return "generic";
}

/**
 * Formats a raw number or partial number for embossed card display
 */
export function formatCardDisplayNumber(rawNumber: string, network: DetectedCardNetwork): string {
  const digits = rawNumber.replace(/\D/g, "");
  if (!digits) {
    return "••••  ••••  ••••  ••••";
  }

  if (network === "amex") {
    const p1 = digits.slice(0, 4).padEnd(4, "•");
    const p2 = digits.slice(4, 10).padEnd(6, "•");
    const p3 = digits.slice(10, 15).padEnd(5, "•");
    return `${p1}  ${p2}  ${p3}`;
  }

  // 16-digit standard 4-chunk layout
  const chunks: string[] = [];
  for (let i = 0; i < 4; i++) {
    const chunk = digits.slice(i * 4, (i + 1) * 4);
    if (chunk.length > 0) {
      chunks.push(chunk.padEnd(4, "•"));
    } else {
      chunks.push("••••");
    }
  }
  return chunks.join("  ");
}

export const InteractiveCreditCard: React.FC<InteractiveCreditCardProps> = ({
  cardNumber = "",
  cardholderName = "",
  expiry = "",
  cvv = "",
  className = "",
  style,
  testId = "interactive-credit-card",
}) => {
  const network = useMemo(() => detectCardNetwork(cardNumber), [cardNumber]);
  const formattedNumber = useMemo(() => formatCardDisplayNumber(cardNumber, network), [cardNumber, network]);

  const themeClass = useMemo(() => {
    switch (network) {
      case "visa":
        return styles.themeVisa;
      case "mastercard":
        return styles.themeMastercard;
      case "amex":
        return styles.themeAmex;
      case "discover":
        return styles.themeDiscover;
      default:
        return styles.themeDefault;
    }
  }, [network]);

  return (
    <div className={`${styles.cardWrapper} ${className}`.trim()} style={style} data-testid={testId} data-test-id={testId}>
      <div className={`${styles.cardContainer} ${themeClass}`}>
        {/* Top Header Row: EMV Chip + NFC Symbol on Left, CVV badge on Right */}
        <div className={styles.topRow}>
          <div className={styles.chipAndNfc}>
            <div className={styles.emvChip} aria-hidden="true" />
            <div className={styles.nfcWaves} aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M8.5 16.5a5 5 0 0 1 0-7" opacity="0.6" />
                <path d="M12 19a8.5 8.5 0 0 0 0-12" opacity="0.8" />
                <path d="M15.5 21.5a12 12 0 0 0 0-17" />
              </svg>
            </div>
          </div>

          {cvv ? <div className={styles.cvvBadge}>CVC: {cvv}</div> : null}
        </div>

        {/* Center: Card Number */}
        <div className={styles.cardNumberDisplay} aria-label={`Card number ${formattedNumber}`}>
          {formattedNumber}
        </div>

        {/* Bottom: Cardholder Name, Expiration & Brand Wordmark */}
        <div className={styles.bottomRow}>
          <div className={styles.cardHolderCol}>
            <span className={styles.fieldLabel}>Cardholder Name</span>
            <span className={styles.fieldVal}>
              {cardholderName.trim() ? cardholderName.toUpperCase() : "FULL NAME"}
            </span>
          </div>

          <div className={styles.expiryCol}>
            <span className={styles.fieldLabel}>Expires</span>
            <span className={styles.fieldVal}>{expiry.trim() ? expiry : "MM/YY"}</span>
          </div>

          <div className={styles.brandLogoWrap}>
            {network === "visa" && (
              <span
                style={{
                  fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
                  fontSize: "23px",
                  fontWeight: 900,
                  fontStyle: "italic",
                  letterSpacing: "1px",
                  color: "#ffffff",
                  lineHeight: 1,
                  textShadow: "0 2px 4px rgba(0, 0, 0, 0.35)",
                }}
              >
                VISA
              </span>
            )}

            {network === "mastercard" && (
              <svg viewBox="0 0 54 34" height="28" xmlns="http://www.w3.org/2000/svg">
                <circle cx="17" cy="17" r="16" fill="#EB001B" />
                <circle cx="37" cy="17" r="16" fill="#F79E1B" fillOpacity="0.88" />
                <path
                  d="M27 5.7a16 16 0 0 1 0 22.6 16 16 0 0 1 0-22.6z"
                  fill="#FF5F00"
                />
              </svg>
            )}

            {network === "amex" && (
              <div
                style={{
                  border: "1.5px solid #ffffff",
                  padding: "2px 7px",
                  borderRadius: "4px",
                  fontSize: "9px",
                  fontWeight: 900,
                  letterSpacing: "0.5px",
                  lineHeight: "1.1",
                  textAlign: "center",
                }}
              >
                AMERICAN
                <br />
                EXPRESS
              </div>
            )}

            {network === "discover" && (
              <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
                <span style={{ fontSize: "13px", fontWeight: 800, letterSpacing: "1px" }}>DISC</span>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: "#ea580c",
                    display: "inline-block",
                  }}
                />
                <span style={{ fontSize: "13px", fontWeight: 800, letterSpacing: "1px" }}>VER</span>
              </div>
            )}

            {network === "generic" && (
              <div style={{ display: "flex", alignItems: "center", gap: 5, opacity: 0.85 }}>
                <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1px" }}>CARD</span>
                <svg width="22" height="16" viewBox="0 0 24 18" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="1" width="22" height="16" rx="3" />
                  <line x1="1" y1="6" x2="23" y2="6" />
                </svg>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
