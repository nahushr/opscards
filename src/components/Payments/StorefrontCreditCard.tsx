import type React from "react";
import { StyleSheet, Text, View } from "react-native";
import { StorefrontCard } from "../Content/StorefrontCard";

export type CardBrand =
  | "VISA"
  | "MASTERCARD"
  | "AMEX"
  | "DISCOVER"
  | "DINERS_CLUB"
  | "JCB"
  | "UNIONPAY"
  | "MAESTRO"
  | "OTHER";

export const CARD_BRAND_LABELS: Record<CardBrand, string> = {
  VISA: "Visa",
  MASTERCARD: "Mastercard",
  AMEX: "American Express",
  DISCOVER: "Discover",
  DINERS_CLUB: "Diners Club",
  JCB: "JCB",
  UNIONPAY: "UnionPay",
  MAESTRO: "Maestro",
  OTHER: "Card",
};

const BRAND_COLORS: Record<
  CardBrand,
  { backgroundColor: string; accent: string }
> = {
  VISA: { backgroundColor: "#143f8f", accent: "#f6c453" },
  MASTERCARD: { backgroundColor: "#20252b", accent: "#f59e0b" },
  AMEX: { backgroundColor: "#147a91", accent: "#d8f7ff" },
  DISCOVER: { backgroundColor: "#374151", accent: "#f59e0b" },
  DINERS_CLUB: { backgroundColor: "#1f6470", accent: "#d9ffff" },
  JCB: { backgroundColor: "#315f9f", accent: "#f5e6a8" },
  UNIONPAY: { backgroundColor: "#7b1e35", accent: "#f5d0d9" },
  MAESTRO: { backgroundColor: "#8c2432", accent: "#ffd166" },
  OTHER: { backgroundColor: "#375b58", accent: "#d6eeea" },
};

const digitsOnly = (value: string): string => value.replace(/\D/g, "");

/** Detects the network from the card number currently being entered. */
export const detectCardBrand = (value: string): CardBrand => {
  const digits = digitsOnly(value);
  if (!digits) return "OTHER";
  if (/^4/.test(digits)) return "VISA";
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) {
    return "MASTERCARD";
  }
  if (/^3[47]/.test(digits)) return "AMEX";
  if (/^(6011|65|64[4-9])/.test(digits)) return "DISCOVER";
  if (/^3(0[0-5]|[68])/.test(digits)) return "DINERS_CLUB";
  if (/^35/.test(digits)) return "JCB";
  if (/^62/.test(digits)) return "UNIONPAY";
  if (/^(50|5[6-9]|6)/.test(digits)) return "MAESTRO";
  return "OTHER";
};

/** Formats the transient card number into the familiar network grouping. */
export const formatCardNumber = (value: string, brand?: CardBrand): string => {
  const digits = digitsOnly(value).slice(0, brand === "AMEX" ? 15 : 19);
  if (brand === "AMEX") {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)]
      .filter(Boolean)
      .join(" ");
  }
  return digits.match(/.{1,4}/g)?.join(" ") || "";
};

/** Validates a card number locally before only its safe suffix reaches the API. */
export const passesLuhn = (value: string): boolean => {
  const digits = digitsOnly(value);
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let doubleDigit = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (doubleDigit) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleDigit = !doubleDigit;
  }
  return sum % 10 === 0;
};

/** Returns the card brand as a compact badge for both the preview and saved rows. */
export const CardBrandIcon = ({
  brand,
  compact = false,
}: {
  brand: CardBrand | string;
  compact?: boolean;
}): React.JSX.Element => {
  const normalizedKey = (typeof brand === "string" ? brand.toUpperCase() : "OTHER") as CardBrand;
  const safeBrand = CARD_BRAND_LABELS[normalizedKey] ? normalizedKey : "OTHER";
  const colors = BRAND_COLORS[safeBrand] || BRAND_COLORS.OTHER;
  const label = CARD_BRAND_LABELS[safeBrand] || "Card";

  return (
    <View
      style={[
        cardStyles.brandBadge,
        compact && cardStyles.brandBadgeCompact,
        { backgroundColor: colors.accent },
      ]}
      accessibilityLabel={`${label} card`}
    >
      <Text
        style={[
          cardStyles.brandBadgeText,
          compact && cardStyles.brandBadgeTextCompact,
          { color: colors.backgroundColor },
        ]}
      >
        {safeBrand === "MASTERCARD"
          ? "◉ ◉"
          : label.toUpperCase()}
      </Text>
    </View>
  );
};

export type StorefrontCreditCardProps = {
  cardNumber?: string;
  savedLast4?: string;
  cardholderName?: string;
  expiryDate?: string;
  brand?: CardBrand;
};

/** Live card-face preview inspired by modern credit-card UI patterns. */
export const StorefrontCreditCard = ({
  cardNumber = "",
  savedLast4 = "",
  cardholderName = "",
  expiryDate = "",
  brand: brandOverride,
}: StorefrontCreditCardProps): React.JSX.Element => {
  const detectedBrand = brandOverride || detectCardBrand(cardNumber);
  const colors = BRAND_COLORS[detectedBrand] || BRAND_COLORS.OTHER;
  const transientNumber = formatCardNumber(cardNumber, detectedBrand);
  const displayNumber = transientNumber
    ? transientNumber.padEnd(detectedBrand === "AMEX" ? 17 : 19, "•")
    : savedLast4
      ? `•••• •••• •••• ${savedLast4}`
      : "•••• •••• •••• ••••";

  return (
    <StorefrontCard
      style={[cardStyles.card, { backgroundColor: colors.backgroundColor }]}
      accessibilityLabel={`${CARD_BRAND_LABELS[detectedBrand]} card preview`}
    >
      <View style={cardStyles.cardGlowTop} />
      <View style={cardStyles.cardHeader}>
        <Text style={cardStyles.cardEyebrow}>STOREFRONT PAYMENT</Text>
        <CardBrandIcon brand={detectedBrand} />
      </View>
      <View style={cardStyles.chip}>
        <View style={cardStyles.chipLine} />
        <View style={cardStyles.chipLine} />
        <View style={cardStyles.chipLine} />
      </View>
      <Text
        style={cardStyles.cardNumber}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {displayNumber}
      </Text>
      <View style={cardStyles.cardFooter}>
        <View style={cardStyles.cardFooterCopy}>
          <Text style={cardStyles.cardLabel}>CARDHOLDER</Text>
          <Text style={cardStyles.cardValue} numberOfLines={1}>
            {cardholderName.trim().toUpperCase() || "CARDHOLDER NAME"}
          </Text>
        </View>
        <View style={cardStyles.expiryCopy}>
          <Text style={cardStyles.cardLabel}>VALID THRU</Text>
          <Text style={cardStyles.cardValue}>{expiryDate || "MM/YY"}</Text>
        </View>
      </View>
    </StorefrontCard>
  );
};

const cardStyles = StyleSheet.create({
  card: {
    position: "relative",
    width: "100%",
    aspectRatio: 1.62,
    minHeight: 190,
    maxHeight: 250,
    overflow: "hidden",
    borderRadius: 18,
    padding: 22,
    justifyContent: "space-between",
    shadowColor: "#172322",
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 7 },
    elevation: 5,
  },
  cardGlowTop: {
    position: "absolute",
    top: -75,
    right: -30,
    width: 190,
    height: 150,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.16)",
    transform: [{ rotate: "-18deg" }],
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  cardEyebrow: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.3,
  },
  brandBadge: {
    minWidth: 68,
    minHeight: 25,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  brandBadgeCompact: {
    minWidth: 52,
    minHeight: 22,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  brandBadgeText: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.25,
  },
  brandBadgeTextCompact: {
    fontSize: 8,
  },
  chip: {
    width: 42,
    height: 32,
    borderRadius: 7,
    paddingVertical: 5,
    justifyContent: "space-evenly",
    backgroundColor: "#e5bb61",
    borderWidth: 1,
    borderColor: "rgba(85,51,6,0.28)",
  },
  chipLine: {
    height: 1,
    backgroundColor: "rgba(85,51,6,0.35)",
  },
  cardNumber: {
    color: "#ffffff",
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: 1.15,
    marginTop: 4,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  cardFooterCopy: {
    flex: 1,
    minWidth: 0,
  },
  expiryCopy: {
    width: 62,
  },
  cardLabel: {
    color: "rgba(255,255,255,0.62)",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  cardValue: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "800",
    marginTop: 3,
  },
});
