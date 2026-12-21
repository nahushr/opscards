import { useCallback, useMemo, useState } from "react";
import type { AppliedPromoSummary, OrderSummaryPromoInput } from "../../OrderAndShipments/OrderSummaryCard";

export interface PromoCodeOption {
  code: string;
  title?: string;
  discountValue: number;
  isPercent?: boolean;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  isActive?: boolean;
  isDeleted?: boolean;
  expiryDate?: string | null;
}

export interface PromoValidationResult {
  valid: boolean;
  promo?: AppliedPromoSummary;
  error?: string;
}

export type PromoApplyHandler = (
  code: string,
  context: { orderSubtotal: number; currency: string },
) => PromoValidationResult | Promise<PromoValidationResult>;

export interface UsePromoCodeOptions {
  orderSubtotal: number;
  currency?: string;
  appliedPromo?: AppliedPromoSummary | null;
  onPromoChange?: (promo: AppliedPromoSummary | null) => void;
  onApplyPromo?: PromoApplyHandler;
  availablePromos?: readonly PromoCodeOption[];
  suggestedPromoCodes?: Array<{ code: string; label?: string }>;
  disabled?: boolean;
  testId?: string;
}

const DEFAULT_FALLBACK_PROMOS: readonly PromoCodeOption[] = [
  { code: "SEASONAL001", title: "Seasonal Discount", discountValue: 15, isPercent: false, minOrderAmount: 50, isActive: true },
  { code: "FLASH002", title: "Flash Sale 15% Off", discountValue: 15, isPercent: true, minOrderAmount: 75, maxDiscountAmount: 150, isActive: true },
  { code: "VIP003", title: "VIP Member 20% Off", discountValue: 20, isPercent: true, minOrderAmount: 100, maxDiscountAmount: 200, isActive: true },
];

const DEFAULT_SUGGESTED_CODES: Array<{ code: string; label?: string }> = [
  { code: "SEASONAL001", label: "$15 off" },
  { code: "FLASH002", label: "15% off" },
  { code: "VIP003", label: "20% off" },
];

const formatCurrencySimple = (amount: number, currency = "USD"): string => {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
};

export function evaluatePromoOption(
  promo: PromoCodeOption,
  orderSubtotal: number,
  currency = "USD",
): PromoValidationResult {
  if (promo.isDeleted || promo.isActive === false) {
    return { valid: false, error: `Promo code "${promo.code}" is inactive.` };
  }
  if (promo.expiryDate) {
    const expiryTime = Date.parse(promo.expiryDate);
    if (Number.isFinite(expiryTime) && expiryTime < Date.now()) {
      return { valid: false, error: `Promo code "${promo.code}" has expired.` };
    }
  }
  if (promo.minOrderAmount != null && orderSubtotal < promo.minOrderAmount) {
    return {
      valid: false,
      error: `Minimum order of ${formatCurrencySimple(promo.minOrderAmount, currency)} required for ${promo.code}.`,
    };
  }

  let discount = promo.isPercent
    ? (orderSubtotal * promo.discountValue) / 100
    : promo.discountValue;

  if (promo.maxDiscountAmount != null && promo.maxDiscountAmount > 0) {
    discount = Math.min(discount, promo.maxDiscountAmount);
  }
  discount = Math.max(0, Math.min(orderSubtotal, Math.round(discount * 100) / 100));

  const discountLabel = promo.isPercent
    ? `${promo.discountValue}% off`
    : `${formatCurrencySimple(promo.discountValue, currency)} off`;

  return {
    valid: true,
    promo: {
      code: promo.code.toUpperCase(),
      title: promo.title,
      discountAmount: discount,
      discountLabel,
    },
  };
}

/** Shared hook managing promo code state, validation, and OrderSummaryCard promoInput props. */
export function usePromoCode({
  orderSubtotal,
  currency = "USD",
  appliedPromo: controlledPromo,
  onPromoChange,
  onApplyPromo,
  availablePromos,
  suggestedPromoCodes = DEFAULT_SUGGESTED_CODES,
  disabled = false,
  testId,
}: UsePromoCodeOptions): {
  appliedPromo: AppliedPromoSummary | null;
  promoDiscount: number;
  promoInputProps: OrderSummaryPromoInput;
  clearPromo: () => void;
} {
  const [internalPromo, setInternalPromo] = useState<AppliedPromoSummary | null>(null);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const appliedPromo = controlledPromo !== undefined ? controlledPromo : internalPromo;

  const setAppliedPromo = useCallback(
    (next: AppliedPromoSummary | null) => {
      if (controlledPromo === undefined) {
        setInternalPromo(next);
      }
      onPromoChange?.(next);
    },
    [controlledPromo, onPromoChange],
  );

  const handleApply = useCallback(
    async (rawCode: string) => {
      const normalizedCode = rawCode.trim().toUpperCase();
      if (!normalizedCode) {
        setError("Enter a promo code.");
        return;
      }

      setApplying(true);
      setError(null);
      try {
        let result: PromoValidationResult;
        if (onApplyPromo) {
          result = await onApplyPromo(normalizedCode, { orderSubtotal, currency });
        } else {
          const catalog = availablePromos ?? DEFAULT_FALLBACK_PROMOS;
          const match = catalog.find((p) => p.code.trim().toUpperCase() === normalizedCode);
          result = match
            ? evaluatePromoOption(match, orderSubtotal, currency)
            : { valid: false, error: `Promo code "${normalizedCode}" was not found.` };
        }

        if (!result.valid || !result.promo) {
          setError(result.error || `Promo code "${normalizedCode}" is invalid.`);
          return;
        }

        const clampedAmount = Math.max(
          0,
          Math.min(orderSubtotal, Math.round(result.promo.discountAmount * 100) / 100),
        );
        setAppliedPromo({
          ...result.promo,
          code: result.promo.code.toUpperCase(),
          discountAmount: clampedAmount,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to validate promo code.");
      } finally {
        setApplying(false);
      }
    },
    [onApplyPromo, availablePromos, orderSubtotal, currency, setAppliedPromo],
  );

  const clearPromo = useCallback(() => {
    setError(null);
    setAppliedPromo(null);
  }, [setAppliedPromo]);

  const promoDiscount = useMemo(() => {
    if (!appliedPromo) return 0;
    return Math.max(0, Math.min(orderSubtotal, Math.round(appliedPromo.discountAmount * 100) / 100));
  }, [appliedPromo, orderSubtotal]);

  const promoInputProps: OrderSummaryPromoInput = useMemo(
    () => ({
      appliedPromo,
      onApply: handleApply,
      onRemove: clearPromo,
      suggestedCodes: suggestedPromoCodes,
      applying,
      error,
      disabled,
      testId,
    }),
    [appliedPromo, handleApply, clearPromo, suggestedPromoCodes, applying, error, disabled, testId],
  );

  return { appliedPromo, promoDiscount, promoInputProps, clearPromo };
}
