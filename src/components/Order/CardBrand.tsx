import type React from "react";
import { StyleSheet, Text, View } from "react-native";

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

export const CARD_BRAND_PALETTES: Record<CardBrand, {
  surface: string;
  accent: string;
  glowTop: string;
  glowBottom: string;
}> = {
  VISA: {
    surface: "#143f8f",
    accent: "#f6c453",
    glowTop: "rgba(67,165,255,0.28)",
    glowBottom: "rgba(18,39,112,0.42)",
  },
  MASTERCARD: {
    surface: "#20212b",
    accent: "#f59e0b",
    glowTop: "rgba(229,42,70,0.28)",
    glowBottom: "rgba(240,126,32,0.24)",
  },
  AMEX: {
    surface: "#08718a",
    accent: "#d8f7ff",
    glowTop: "rgba(89,224,226,0.27)",
    glowBottom: "rgba(4,73,132,0.38)",
  },
  DISCOVER: {
    surface: "#343b45",
    accent: "#f59e0b",
    glowTop: "rgba(255,147,48,0.28)",
    glowBottom: "rgba(139,83,35,0.35)",
  },
  DINERS_CLUB: {
    surface: "#1f6470",
    accent: "#d9ffff",
    glowTop: "rgba(89,223,202,0.26)",
    glowBottom: "rgba(22,74,116,0.4)",
  },
  JCB: {
    surface: "#315f9f",
    accent: "#f5e6a8",
    glowTop: "rgba(90,184,255,0.3)",
    glowBottom: "rgba(23,127,95,0.3)",
  },
  UNIONPAY: {
    surface: "#7b1e35",
    accent: "#f5d0d9",
    glowTop: "rgba(237,75,72,0.28)",
    glowBottom: "rgba(36,91,165,0.34)",
  },
  MAESTRO: {
    surface: "#762938",
    accent: "#ffd166",
    glowTop: "rgba(239,61,67,0.28)",
    glowBottom: "rgba(32,91,177,0.35)",
  },
  OTHER: {
    surface: "#375b58",
    accent: "#d6eeea",
    glowTop: "rgba(117,192,166,0.27)",
    glowBottom: "rgba(40,91,124,0.34)",
  },
};

const digitsOnly = (value: string): string => value.replace(/\D/g, "");

/** Detects the network from the card number currently being entered. */
export const detectCardBrand = (value: string): CardBrand => {
  const digits = digitsOnly(value);
  if (!digits) return "OTHER";
  if (/^4/.test(digits)) return "VISA";
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) return "MASTERCARD";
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

/** Brand wordmarks and symbols rendered directly on a payment card face. */
export const CardBrandLogo = ({
  brand,
  compact = false,
}: {
  brand: CardBrand | string;
  compact?: boolean;
}): React.JSX.Element => {
  const normalizedKey = (typeof brand === "string" ? brand.toUpperCase() : "OTHER") as CardBrand;
  const safeBrand = CARD_BRAND_LABELS[normalizedKey] ? normalizedKey : "OTHER";
  const textSize = compact ? 16 : 20;

  switch (safeBrand) {
    case "VISA":
      return (
        <View style={logoStyles.logo} accessibilityLabel="Visa logo">
          <Text style={[logoStyles.visa, { fontSize: textSize }]}>VISA</Text>
        </View>
      );
    case "MASTERCARD":
      return (
        <View style={[logoStyles.logo, logoStyles.mastercard]} accessibilityLabel="Mastercard logo">
          <View style={logoStyles.mastercardCircles}>
            <View style={[logoStyles.mastercardCircle, logoStyles.mastercardRed]} />
            <View style={[logoStyles.mastercardCircle, logoStyles.mastercardOrange]} />
          </View>
          <Text style={logoStyles.mastercardText}>mastercard</Text>
        </View>
      );
    case "AMEX":
      return (
        <View style={[logoStyles.logo, logoStyles.amex]} accessibilityLabel="American Express logo">
          <Text style={logoStyles.amexText}>AMERICAN</Text>
          <Text style={logoStyles.amexText}>EXPRESS</Text>
        </View>
      );
    case "DISCOVER":
      return (
        <View style={[logoStyles.logo, logoStyles.discover]} accessibilityLabel="Discover logo">
          <Text style={logoStyles.discoverText}>DISC</Text>
          <View style={logoStyles.discoverO} />
          <Text style={logoStyles.discoverText}>VER</Text>
        </View>
      );
    case "DINERS_CLUB":
      return (
        <View style={[logoStyles.logo, logoStyles.diners]} accessibilityLabel="Diners Club logo">
          <View style={logoStyles.dinersMark}><Text style={logoStyles.dinersD}>D</Text></View>
          <Text style={logoStyles.dinersText}>DINERS CLUB</Text>
        </View>
      );
    case "JCB":
      return (
        <View style={[logoStyles.logo, logoStyles.jcb]} accessibilityLabel="JCB logo">
          <View style={[logoStyles.jcbLetter, logoStyles.jcbRed]}><Text style={logoStyles.jcbText}>J</Text></View>
          <View style={[logoStyles.jcbLetter, logoStyles.jcbBlue]}><Text style={logoStyles.jcbText}>C</Text></View>
          <View style={[logoStyles.jcbLetter, logoStyles.jcbGreen]}><Text style={logoStyles.jcbText}>B</Text></View>
        </View>
      );
    case "UNIONPAY":
      return (
        <View style={[logoStyles.logo, logoStyles.unionPay]} accessibilityLabel="UnionPay logo">
          <Text style={logoStyles.unionPayText}>UnionPay</Text>
          <View style={logoStyles.unionPayLines}>
            <View style={[logoStyles.unionPayLine, { backgroundColor: "#ec3845" }]} />
            <View style={[logoStyles.unionPayLine, { backgroundColor: "#2e8aca" }]} />
            <View style={[logoStyles.unionPayLine, { backgroundColor: "#72b76a" }]} />
          </View>
        </View>
      );
    case "MAESTRO":
      return (
        <View style={[logoStyles.logo, logoStyles.maestro]} accessibilityLabel="Maestro logo">
          <View style={logoStyles.mastercardCircles}>
            <View style={[logoStyles.mastercardCircle, logoStyles.mastercardRed]} />
            <View style={[logoStyles.mastercardCircle, logoStyles.maestroBlue]} />
          </View>
          <Text style={logoStyles.mastercardText}>maestro</Text>
        </View>
      );
    default:
      return (
        <View style={logoStyles.logo} accessibilityLabel="Payment card logo">
          <Text style={[logoStyles.otherText, { fontSize: textSize }]}>CARD</Text>
        </View>
      );
  }
};

/** Compact payment network badge shared by saved payment method cards. */
export const CardBrandIcon = ({
  brand,
  compact = false,
}: {
  brand: CardBrand | string;
  compact?: boolean;
}): React.JSX.Element => {
  const normalizedKey = (typeof brand === "string" ? brand.toUpperCase() : "OTHER") as CardBrand;
  const safeBrand = CARD_BRAND_LABELS[normalizedKey] ? normalizedKey : "OTHER";
  const colors = CARD_BRAND_PALETTES[safeBrand];
  const label = CARD_BRAND_LABELS[safeBrand];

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
          { color: colors.surface },
        ]}
      >
        {safeBrand === "MASTERCARD" ? "◉ ◉" : label.toUpperCase()}
      </Text>
    </View>
  );
};

const logoStyles = StyleSheet.create({
  logo: {
    minWidth: 68,
    minHeight: 30,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  visa: {
    color: "#ffffff",
    fontStyle: "italic",
    fontWeight: "900",
    letterSpacing: -0.8,
  },
  mastercard: {
    gap: 1,
  },
  mastercardCircles: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 2,
  },
  mastercardCircle: {
    width: 17,
    height: 17,
    borderRadius: 9,
  },
  mastercardRed: {
    backgroundColor: "#eb001b",
  },
  mastercardOrange: {
    marginLeft: -7,
    backgroundColor: "#f79e1b",
  },
  maestroBlue: {
    marginLeft: -7,
    backgroundColor: "#009ddd",
  },
  mastercardText: {
    color: "#ffffff",
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 0.1,
  },
  amex: {
    minWidth: 76,
    alignItems: "center",
    gap: 0,
  },
  amexText: {
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.4,
  },
  discover: {
    flexDirection: "row",
    alignItems: "center",
  },
  discoverText: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: -0.4,
  },
  discoverO: {
    width: 12,
    height: 12,
    marginHorizontal: -1,
    borderWidth: 3,
    borderColor: "#f28c28",
    borderRadius: 6,
  },
  diners: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  dinersMark: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "#ffffff",
    borderRadius: 10,
  },
  dinersD: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "900",
  },
  dinersText: {
    color: "#ffffff",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 0.2,
  },
  jcb: {
    flexDirection: "row",
    minWidth: 64,
    gap: 1,
  },
  jcbLetter: {
    width: 16,
    height: 23,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 2,
  },
  jcbRed: {
    backgroundColor: "#d7193f",
  },
  jcbBlue: {
    backgroundColor: "#1673bd",
  },
  jcbGreen: {
    backgroundColor: "#2d9a69",
  },
  jcbText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "900",
  },
  unionPay: {
    gap: 2,
  },
  unionPayText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "900",
    fontStyle: "italic",
    letterSpacing: -0.5,
  },
  unionPayLines: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 2,
  },
  unionPayLine: {
    width: 12,
    height: 2,
    borderRadius: 1,
  },
  maestro: {
    gap: 1,
  },
  otherText: {
    color: "#ffffff",
    fontWeight: "900",
    letterSpacing: 0.8,
  },
});

const cardStyles = StyleSheet.create({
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
});
