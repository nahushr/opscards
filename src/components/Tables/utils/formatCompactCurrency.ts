/** Format numeric amounts with a currency symbol and compact magnitude. The en-US locale is a formatting-only default. */
export const formatCompactCurrency = (
  value: unknown,
  currencyCode: string,
  locale = "en-US",
): string => {
  const rawValue = typeof value === "number" ? String(value) :
    typeof value === "string" ? value.trim() : "";
  if (!rawValue) return "";

  const numericText = rawValue
    .replace(/^[A-Z]{3}\s*/i, "")
    .replace(/^\p{Sc}\s*/u, "")
    .replace(/,/g, "");
  const amount = Number(numericText);
  if (!Number.isFinite(amount)) return rawValue;

  const normalizedCurrency = currencyCode.trim().toUpperCase();
  if (!normalizedCurrency) {
    return new Intl.NumberFormat(locale, {
      notation: "compact",
      maximumFractionDigits: 1,
      minimumFractionDigits: 0,
    }).format(amount);
  }
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: normalizedCurrency,
      notation: "compact",
      maximumFractionDigits: 1,
      minimumFractionDigits: 0,
    }).format(amount);
  } catch {
    const compactAmount = new Intl.NumberFormat(locale, {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(amount);
    return `${normalizedCurrency} ${compactAmount}`;
  }
};
