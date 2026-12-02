import serverPromotionsData from "../data/serverPromotions100.json";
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
  createdAt: { dbColumn: "promotions.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockPromoService = createMockEntityGridService({
  entityName: "promos",
  gridType: "promos",
  initialRows: normalizedPromotions,
  columnDbMap: PROMO_COLUMN_TO_DB_MAP,
});
