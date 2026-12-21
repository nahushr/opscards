import { type AddEditPromotionProps, type AddEditPromotionValues } from "@simplishelf/opscards";
import { fetchUserGroups, fetchUsers } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

const promoUserOptions = fetchUsers({ start: 0, end: 15 }).map((u) => ({
  value: `${u.name} (${u.email})`,
  label: `${u.name} (${u.email})`,
}));

const promoUserGroupOptions = fetchUserGroups(0, 12).map((g) => ({
  value: g.name,
  label: `${g.name} (${g.members} members)`,
}));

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
  startDate: { dateTime: new Date("2026-12-01T09:00:00-05:00"), timezone: "America/New_York" },
  expiryDate: { dateTime: new Date("2027-01-15T23:59:00-05:00"), timezone: "America/New_York" },
  status: "Scheduled",
  isActive: false,
  scope: {
    channels: ["Online Storefront"],
    customerGroups: promoUserGroupOptions.slice(0, 2).map((g) => g.value),
    targetUserGroups: promoUserGroupOptions.slice(0, 2).map((g) => g.value),
    targetUsers: promoUserOptions.slice(0, 2).map((u) => u.value),
    applicableCategories: ["Outerwear", "Base layers"],
    excludedCategories: [],
    minimumPurchaseAmount: 75,
    maximumDiscountCap: 60,
    perCustomerLimit: 1,
  },
  notes: "Coordinate launch with the winter catalog email.",
};

export const addEditPromotionTestData: Partial<AddEditPromotionValues> = promotionFormTestData;

export const addEditPromotionProps: AddEditPromotionProps = {
  testData: addEditPromotionTestData,
  userOptions: promoUserOptions,
  userGroupOptions: promoUserGroupOptions,
  testId: "add-edit-promotion-example",
  onSubmit: (values) =>
    logToShowcaseConsole(`[AddEditPromotion] submit: ${JSON.stringify({ promoCode: values.promoCode, name: values.name, discountValue: values.discountValue })}`),
};
