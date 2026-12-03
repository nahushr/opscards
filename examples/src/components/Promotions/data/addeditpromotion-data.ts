import type { AddEditPromotionValues } from "@simplishelf/opscards";

export const promotionFormTestData: Partial<AddEditPromotionValues> = {
  promoCode: "NORTHSTAR15",
  name: "Northstar Winter Launch",
  description: "15% off selected cold-weather essentials for the winter launch.",
  discountValue: 15,
  isPercent: true,
  currency: "USD",
  usageLimit: 500,
  redemptionCount: 38,
  refundGeneratedVoucher: true,
  startDate: "2026-12-01",
  expiryDate: "2027-01-15",
  status: "Scheduled",
  isActive: false,
  scope: {
    channels: ["Online Storefront"],
    customerGroups: ["Loyalty members"],
    applicableCategories: ["Outerwear", "Base layers"],
    excludedCategories: [],
    minimumPurchaseAmount: 75,
    maximumDiscountCap: 60,
    perCustomerLimit: 1,
  },
  notes: "Coordinate launch with the winter catalog email.",
};

export const addEditPromotionTestData: Partial<AddEditPromotionValues> = promotionFormTestData;
