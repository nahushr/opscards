import { evaluatePromoOption, type PromoValidationResult } from "@simplishelf/opscards";
import serverPromotionsData from "../data/serverPromotions550.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

const normalizedPromotions = (serverPromotionsData as any[]).map((promo, index) => ({
  ...promo,
  id: promo.id ?? promo.promotionId ?? index + 1,
  promoId: promo.promoId ?? promo.promotionId ?? index + 1,
  promoCode: promo.promoCode ?? promo.code ?? `PROMO-${index + 1}`,
  name: promo.name ?? promo.title ?? `Campaign #${index + 1}`,
  isPercent: promo.isPercent ?? Boolean(promo.isDiscountPercent),
  currency: promo.currency ?? "USD",
  expiryDate: promo.expiryDate ?? promo.endDate ?? null,
  refundGeneratedVoucher: Boolean(promo.refundGeneratedVoucher),
  isDeleted: Boolean(promo.isDeleted ?? (Number(promo.promotionId ?? index) % 13 === 0)),
  createdByUser: promo.createdByUser ?? {
    firstName: index % 2 === 0 ? "Sofia" : "Marcus",
    lastName: index % 2 === 0 ? "Bennett" : "Vance",
    email: index % 2 === 0 ? "sofia.bennett@simplishelf.com" : "marcus.vance@simplishelf.com",
    createdAt: promo.createdAt,
  },
}));

/** UI PromoGrid column -> database schema column mapping */
export const PROMO_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  promoId: { dbColumn: "promotions.promo_id", recordPaths: ["promoId", "promotionId"], type: "number" },
  promoCode: { dbColumn: "promotions.promo_code", recordPaths: ["promoCode", "code"] },
  name: { dbColumn: "promotions.name", recordPaths: ["name", "title"] },
  description: { dbColumn: "promotions.description", recordPaths: ["description"] },
  promoDetails: { dbColumn: "promotions.promo_code", recordPaths: ["promoCode", "code", "name", "description"] },
  discountValue: { dbColumn: "promotions.discount_value", recordPaths: ["discountValue"], type: "number" },
  isDiscountPercent: { dbColumn: "promotions.is_discount_percent", recordPaths: ["isDiscountPercent", "isPercent"], type: "boolean" },
  usageLimit: { dbColumn: "promotions.usage_limit", recordPaths: ["usageLimit"], type: "number" },
  usageCount: { dbColumn: "promotions.usage_count", recordPaths: ["usageCount", "redemptionCount"], type: "number" },
  pricingRedemption: { dbColumn: "promotions.discount_value", recordPaths: ["discountValue", "usageLimit", "currency"], type: "number" },
  status: { dbColumn: "promotions.status", recordPaths: ["status"] },
  startDate: { dbColumn: "promotions.start_date", recordPaths: ["startDate"], type: "date" },
  expiryDate: { dbColumn: "promotions.expiry_date", recordPaths: ["expiryDate", "endDate"], type: "date" },
  promotionLifecycle: { dbColumn: "promotions.start_date", recordPaths: ["startDate", "expiryDate", "status"], type: "date" },
  createdBy: { dbColumn: "users.email", recordPaths: ["createdByUser.email", "createdAt"] },
  createdAt: { dbColumn: "promotions.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockPromoService = createMockEntityGridService({
  entityName: "promos",
  gridType: "promos",
  initialRows: normalizedPromotions,
  columnDbMap: PROMO_COLUMN_TO_DB_MAP,
});

export const SAMPLE_SUGGESTED_PROMO_CODES: Array<{ code: string; label?: string }> = [
  { code: "SEASONAL001", label: "$15 off" },
  { code: "FLASH002", label: "15% off" },
  { code: "VIP003", label: "20% off" },
];

export function validateMockPromoSync(
  rawCode: string,
  { orderSubtotal, currency = "USD" }: { orderSubtotal: number; currency?: string },
): PromoValidationResult {
  const code = rawCode.trim().toUpperCase();
  const match = normalizedPromotions.find(
    (promo) => String(promo.promoCode ?? promo.code ?? "").trim().toUpperCase() === code,
  );
  if (!match) {
    return { valid: false, error: `Promo code "${code}" was not found.` };
  }
  return evaluatePromoOption(
    {
      code: String(match.promoCode ?? match.code),
      title: match.name ?? match.title,
      discountValue: Number(match.discountValue ?? 0),
      isPercent: Boolean(match.isPercent ?? match.isDiscountPercent),
      minOrderAmount: match.minOrderAmount != null ? Number(match.minOrderAmount) : undefined,
      maxDiscountAmount: match.maxDiscountAmount != null ? Number(match.maxDiscountAmount) : undefined,
      isActive: String(match.status ?? "Active").toLowerCase() === "active",
      isDeleted: Boolean(match.isDeleted),
    },
    orderSubtotal,
    currency,
  );
}

export async function applyMockPromoCode(
  rawCode: string,
  context: { orderSubtotal: number; currency: string },
): Promise<PromoValidationResult> {
  return validateMockPromoSync(rawCode, context);
}
