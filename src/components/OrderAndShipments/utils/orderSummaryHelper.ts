/**
 * Shared order and purchase order financial calculation helpers.
 */

export const DEFAULT_STATE_TAX_RATES: Record<string, number> = {
  AL: 4.0, AK: 0.0, AZ: 5.6, AR: 6.5, CA: 8.25, CO: 2.9, CT: 6.35, DE: 0.0, FL: 6.0, GA: 4.0,
  HI: 4.0, ID: 6.0, IL: 6.25, IN: 7.0, IA: 6.0, KS: 6.5, KY: 6.0, LA: 4.45, ME: 5.5, MD: 6.0,
  MA: 6.25, MI: 6.0, MN: 6.875, MS: 7.0, MO: 4.225, MT: 0.0, NE: 5.5, NV: 6.85, NH: 0.0, NJ: 6.625,
  NM: 5.125, NY: 8.0, NC: 4.75, ND: 5.0, OH: 5.75, OK: 4.5, OR: 0.0, PA: 6.0, RI: 7.0, SC: 6.0,
  SD: 4.5, TN: 7.0, TX: 6.25, UT: 6.1, VT: 6.0, VA: 5.3, WA: 6.5, WV: 6.0, WI: 5.0, WY: 4.0,
};

export function getEstimatedTaxRate(state?: string, country?: string): number {
  const normCountry = (country ?? "US").trim().toUpperCase();
  if (normCountry === "US" || normCountry === "USA" || normCountry === "UNITED STATES") {
    const normState = (state ?? "").trim().toUpperCase();
    return DEFAULT_STATE_TAX_RATES[normState] ?? 7.0;
  }
  if (normCountry === "CA" || normCountry === "CAN" || normCountry === "CANADA") return 13.0; // HST/GST
  if (normCountry === "GB" || normCountry === "GBR" || normCountry === "UNITED KINGDOM") return 20.0; // VAT
  if (normCountry === "IN" || normCountry === "IND" || normCountry === "INDIA") return 18.0; // GST
  return 7.5;
}

export function calculateEstimatedFulfillment(itemCount: number, grossSubtotal: number): { packagingFee: number; totalShipping: number } {
  if (itemCount === 0) {
    return { packagingFee: 0, totalShipping: 0 };
  }
  // Standard packaging: $2.50 base + $0.75 per additional item
  const packagingFee = Math.round((2.5 + Math.max(0, itemCount - 1) * 0.75) * 100) / 100;
  // Standard shipping: Free if subtotal >= 200, otherwise $15.00 flat standard
  const totalShipping = grossSubtotal >= 200 ? 0 : 15.0;
  return { packagingFee, totalShipping };
}

export interface CalculatedOrderTotals {
  grossSubtotal: number;
  discount: number;
  subtotalAfterDiscount: number;
  packagingFee: number;
  totalShipping: number;
  subtotalBeforeTax: number;
  taxRate: number;
  salesTax: number;
  grandTotal: number;
  itemCount: number;
}

const roundAmount = (val: number): number => Math.round((val + Number.EPSILON) * 100) / 100;

export function calculateOrderTotals(
  lines: Array<{ quantity?: number; unitPrice?: number; lineTotal?: number }>,
  address?: { state?: string; country?: string },
  manualDiscount?: number,
): CalculatedOrderTotals {
  const safeLines = Array.isArray(lines) ? lines : [];
  const itemCount = safeLines.reduce((sum, line) => sum + (line.quantity || 1), 0);
  const grossSubtotal = roundAmount(
    safeLines.reduce((sum, line) => sum + (line.quantity || 1) * (line.unitPrice || 0), 0),
  );

  const discount = roundAmount(
    manualDiscount != null && manualDiscount > 0
      ? manualDiscount
      : safeLines.reduce((sum, line) => {
          const rawTotal = (line.quantity || 1) * (line.unitPrice || 0);
          return sum + (line.lineTotal != null && line.lineTotal < rawTotal ? rawTotal - line.lineTotal : 0);
        }, 0),
  );

  const subtotalAfterDiscount = Math.max(0, roundAmount(grossSubtotal - discount));
  const fulfillment = calculateEstimatedFulfillment(itemCount, subtotalAfterDiscount);
  const packagingFee = fulfillment.packagingFee;
  const totalShipping = fulfillment.totalShipping;
  const subtotalBeforeTax = roundAmount(subtotalAfterDiscount + packagingFee + totalShipping);

  const taxRate = getEstimatedTaxRate(address?.state, address?.country);
  const salesTax = subtotalAfterDiscount > 0 ? roundAmount((subtotalAfterDiscount + packagingFee) * (taxRate / 100)) : 0;
  const grandTotal = roundAmount(subtotalBeforeTax + salesTax);

  return {
    grossSubtotal,
    discount,
    subtotalAfterDiscount,
    packagingFee,
    totalShipping,
    subtotalBeforeTax,
    taxRate,
    salesTax,
    grandTotal,
    itemCount,
  };
}

import { calculateDynamicSalesTax } from "../../../thirdPartyIntegrations/taxService";

export async function defaultCalculateTaxApi(data: {
  address?: { state?: string; country?: string; postal_code?: string; postalCode?: string; city?: string };
  lines?: Array<{ id: string; amount?: number; category?: string; title?: string; sku?: string }>;
}): Promise<{ tax_total?: number; lines: Array<{ id: string; tax?: number; rate_pct: number }> }> {
  const result = await calculateDynamicSalesTax(
    data.address,
    (data.lines ?? []).map((line) => ({
      id: line.id,
      amount: line.amount ?? 0,
      category: line.category,
      title: line.title,
      sku: line.sku,
    })),
  );
  return {
    tax_total: result.taxTotal,
    lines: result.lines,
  };
}
