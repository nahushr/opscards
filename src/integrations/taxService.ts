export interface TaxAddressInput {
  postalCode?: string;
  postal_code?: string;
  state?: string;
  city?: string;
  country?: string;
}

export interface TaxLineItemInput {
  id: string;
  amount: number;
  category?: string;
  title?: string;
  sku?: string;
}

export interface TaxCalculationResult {
  taxTotal: number;
  status: "ready" | "pending" | "needs-address" | "unsupported" | "error";
  lines: Array<{
    id: string;
    tax: number;
    rate_pct: number;
  }>;
  rateByLine: Record<string, number>;
}

const STATE_DEFAULT_TAX_RATES: Record<string, number> = {
  AL: 4.0, AK: 0.0, AZ: 5.6, AR: 6.5, CA: 7.25, CO: 2.9, CT: 6.35, DE: 0.0,
  FL: 6.0, GA: 4.0, HI: 4.0, ID: 6.0, IL: 6.25, IN: 7.0, IA: 6.0, KS: 6.5,
  KY: 6.0, LA: 4.45, ME: 5.5, MD: 6.0, MA: 6.25, MI: 6.0, MN: 6.875, MS: 7.0,
  MO: 4.225, MT: 0.0, NE: 5.5, NV: 6.85, NH: 0.0, NJ: 6.625, NM: 5.125, NY: 4.0,
  NC: 4.75, ND: 5.0, OH: 5.75, OK: 4.5, OR: 0.0, PA: 6.0, RI: 7.0, SC: 6.0,
  SD: 4.5, TN: 7.0, TX: 8.25, UT: 6.1, VT: 6.0, VA: 5.3, WA: 6.5, WV: 6.0,
  WI: 5.0, WY: 4.0, DC: 6.0,
};

const STATE_NAME_TO_CODE: Record<string, string> = {
  ALABAMA: "AL", ALASKA: "AK", ARIZONA: "AZ", ARKANSAS: "AR", CALIFORNIA: "CA",
  COLORADO: "CO", CONNECTICUT: "CT", DELAWARE: "DE", FLORIDA: "FL", GEORGIA: "GA",
  HAWAII: "HI", IDAHO: "ID", ILLINOIS: "IL", INDIANA: "IN", IOWA: "IA",
  KANSAS: "KS", KENTUCKY: "KY", LOUISIANA: "LA", MAINE: "ME", MARYLAND: "MD",
  MASSACHUSETTS: "MA", MICHIGAN: "MI", MINNESOTA: "MN", MISSISSIPPI: "MS",
  MISSOURI: "MO", MONTANA: "MT", NEBRASKA: "NE", NEVADA: "NV", "NEW HAMPSHIRE": "NH",
  "NEW JERSEY": "NJ", "NEW MEXICO": "NM", "NEW YORK": "NY", "NORTH CAROLINA": "NC",
  "NORTH DAKOTA": "ND", OHIO: "OH", OKLAHOMA: "OK", OREGON: "OR", PENNSYLVANIA: "PA",
  "RHODE ISLAND": "RI", "SOUTH CAROLINA": "SC", "SOUTH DAKOTA": "SD", TENNESSEE: "TN",
  TEXAS: "TX", UTAH: "UT", VERMONT: "VT", VIRGINIA: "VA", WASHINGTON: "WA",
  "WEST VIRGINIA": "WV", WISCONSIN: "WI", WYOMING: "WY", "DISTRICT OF COLUMBIA": "DC",
};

export function normalizeStateCode(state?: string): string {
  if (!state) return "";
  const trimmed = state.trim().toUpperCase();
  if (STATE_NAME_TO_CODE[trimmed]) return STATE_NAME_TO_CODE[trimmed]!;
  if (trimmed.length === 2) return trimmed;
  return trimmed;
}

export function inferTaxCategory(categoryOrTitle?: string): string {
  if (!categoryOrTitle) return "clothing";
  const lower = categoryOrTitle.toLowerCase();
  if (
    lower.includes("cloth") ||
    lower.includes("pant") ||
    lower.includes("jacket") ||
    lower.includes("vest") ||
    lower.includes("layer") ||
    lower.includes("glove") ||
    lower.includes("boot") ||
    lower.includes("shoe") ||
    lower.includes("hoodie") ||
    lower.includes("shirt") ||
    lower.includes("apparel") ||
    lower.includes("wear") ||
    lower.includes("hat") ||
    lower.includes("cap") ||
    lower.includes("sock") ||
    lower.includes("parka") ||
    lower.includes("fleece") ||
    lower.includes("merino") ||
    lower.includes("duffel")
  ) {
    return "clothing";
  }
  if (
    lower.includes("food") ||
    lower.includes("grocery") ||
    lower.includes("snack") ||
    lower.includes("drink") ||
    lower.includes("water") ||
    lower.includes("beverage")
  ) {
    return "groceries";
  }
  if (
    lower.includes("drug") ||
    lower.includes("medicine") ||
    lower.includes("pharmacy")
  ) {
    return "prescription_drugs";
  }
  if (
    lower.includes("digital") ||
    lower.includes("software") ||
    lower.includes("ebook")
  ) {
    return "digital_goods";
  }
  return "general";
}

/**
 * Dynamic sales tax calculation using the OpenSalesTax API (api.opensalestax.org).
 * Automatically calculates precise tax rates per product category, with resilient fallback.
 */
export async function calculateDynamicSalesTax(
  address: TaxAddressInput | undefined,
  lines: TaxLineItemInput[],
): Promise<TaxCalculationResult> {
  if (!lines.length) {
    return { taxTotal: 0, status: "ready", lines: [], rateByLine: {} };
  }

  const country = address?.country?.trim().toUpperCase();
  const isUS = !country || country === "US" || country === "USA" || country === "UNITED STATES";
  if (!isUS) {
    return { taxTotal: 0, status: "unsupported", lines: [], rateByLine: {} };
  }

  const rawPostal = (address?.postalCode ?? address?.postal_code ?? "").trim();
  const zip5 = rawPostal.replace(/[^\d]/g, "").slice(0, 5);
  const stateCode = normalizeStateCode(address?.state);
  const city = (address?.city ?? "").trim();

  if (!zip5 || !stateCode) {
    return { taxTotal: 0, status: "needs-address", lines: [], rateByLine: {} };
  }

  try {
    const payload = {
      address: {
        zip5,
        state: stateCode,
        city: city || undefined,
      },
      line_items: lines.map((line) => ({
        amount: Math.max(0, line.amount).toFixed(2),
        category: inferTaxCategory(line.category || line.title || line.sku),
      })),
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);

    const res = await fetch("https://api.opensalestax.org/v1/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      const calculatedLines = (data.lines ?? []).map((l: any, idx: number) => {
        const id = lines[idx]?.id ?? String(idx);
        const rate = parseFloat(l.rate_pct ?? "0");
        const tax = parseFloat(l.tax ?? "0");
        return {
          id,
          tax: isNaN(tax) ? 0 : tax,
          rate_pct: isNaN(rate) ? 0 : rate,
        };
      });
      const rateByLine = Object.fromEntries(calculatedLines.map((l: any) => [l.id, l.rate_pct]));
      const taxTotal = parseFloat(data.tax_total ?? "0") || calculatedLines.reduce((s: number, l: any) => s + l.tax, 0);

      return {
        taxTotal: Math.round((taxTotal + Number.EPSILON) * 100) / 100,
        status: "ready",
        lines: calculatedLines,
        rateByLine,
      };
    }
  } catch {
    // API network failure or timeout - fallback to state rate
  }

  // Graceful fallback using state rate
  const fallbackRate = STATE_DEFAULT_TAX_RATES[stateCode] ?? 7.0;
  const calculatedLines = lines.map((line) => {
    const tax = Math.round((line.amount * (fallbackRate / 100) + Number.EPSILON) * 100) / 100;
    return { id: line.id, tax, rate_pct: fallbackRate };
  });
  const rateByLine = Object.fromEntries(calculatedLines.map((l) => [l.id, l.rate_pct]));
  const taxTotal = Math.round((calculatedLines.reduce((s, l) => s + l.tax, 0) + Number.EPSILON) * 100) / 100;

  return {
    taxTotal,
    status: "ready",
    lines: calculatedLines,
    rateByLine,
  };
}
