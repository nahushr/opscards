import type { PromoRuleDetails, ViewPromotionData, ViewPromotionDetailsProps } from "@simplishelf/opscards";
import { fetchOrders, fetchPurchaseOrders, fetchUserGroups, fetchUsers } from "../../../mockservices";
import { ULTIMATE_COMPANY_PERMISSIONS } from "../../../data/ultimateCompanyPermissions";

const allUserGroups = fetchUserGroups(0, 500);
const allOrders = fetchOrders(0, 500);

const sampleEligibleGroups = allUserGroups.slice(0, 15);
const sampleEligibleUsers = fetchUsers({ start: 0, end: 18 });
const sampleUsedUsers = fetchUsers({ start: 0, end: 15 }).map((user, idx) => ({
  ...user,
  promoUseCount: Math.min(1 + (idx % 3), 1 + (idx % 4)),
}));
const sampleUsedOrders = fetchOrders(0, 15);
const sampleUsedPurchaseOrders = fetchPurchaseOrders(0, 15);

const sampleUserGroupPromoRules: Record<string, PromoRuleDetails> = Object.fromEntries(
  sampleEligibleGroups.map((group, idx) => [
    String(group.userGroupId),
    {
      minPurchase: 50 + (idx % 5) * 25,
      maxDiscountCap: 100 + (idx % 4) * 50,
      perCustomerLimit: 1 + (idx % 3),
    },
  ]),
);

const sampleUserPromoRules: Record<string, PromoRuleDetails> = Object.fromEntries(
  sampleEligibleUsers.map((user, idx) => [
    String(user.userId),
    {
      minPurchase: 25 + (idx % 6) * 25,
      maxDiscountCap: 75 + (idx % 5) * 25,
      perCustomerLimit: 1 + (idx % 4),
    },
  ]),
);

export const samplePromotionData: ViewPromotionData = {
  promoId: 532,
  name: "Fall Outdoor Essentials 20% Off",
  promoCode: "FALL20-2026",
  description:
    "Special seasonal discount campaign offering 20% off all technical outerwear, fleece layers, and mountaineering packs for verified members and newsletter subscribers.",
  discountValue: 20,
  isPercent: true,
  currency: "USD",
  startDate: { dateTime: new Date("2026-12-01T09:00:00-05:00"), timezone: "America/New_York" },
  expiryDate: { dateTime: new Date("2027-01-15T23:59:00-05:00"), timezone: "America/New_York" },
  status: "Scheduled",
  isActive: false,
  isDeleted: false,
  eligibleUserGroups: sampleEligibleGroups,
  eligibleUsers: sampleEligibleUsers,
  userGroupPromoRules: sampleUserGroupPromoRules,
  userPromoRules: sampleUserPromoRules,
  usedByUsers: sampleUsedUsers,
  usedInOrders: sampleUsedOrders,
  usedInPurchaseOrders: sampleUsedPurchaseOrders,
  notes:
    "Campaign budget authorized under Q3 Marketing Initiative #MKT-2026-FALL. Applicable across US and Canadian fulfillment centers. Excludes shipping surcharges and oversize freight handling fees.",
  createdBy: {
    name: "Elena Rostova",
    email: "elena.rostova@simplishelf.example",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  createdAt: "2026-08-15T11:20:00Z",
  modifiedBy: {
    name: "Marcus Vance",
    email: "marcus.vance@simplishelf.example",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  modifiedAt: "2026-10-01T09:15:00Z",
};

export const viewPromotionDetailsProps: ViewPromotionDetailsProps = {
  data: samplePromotionData,
  labels: {
    startDate: "Starts",
    expiryDate: "Expires",
    status: "Campaign status",
  },
  fieldStyles: {
    startDate: {
      card: { padding: "12px 14px", border: "1px solid #d5e7dc", borderRadius: 12, background: "#f4faf6" },
      label: { color: "#557366" },
      value: { color: "#155b3c", fontWeight: 700 },
    },
    expiryDate: {
      card: { padding: "12px 14px", border: "1px solid #d5e7dc", borderRadius: 12, background: "#f4faf6" },
      label: { color: "#557366" },
      value: { color: "#155b3c", fontWeight: 700 },
    },
    status: {
      card: { padding: "12px 14px", border: "1px solid #d5e7dc", borderRadius: 12, background: "#f4faf6" },
      label: { color: "#557366" },
      value: { color: "#155b3c", fontWeight: 700 },
    },
    activation: {
      card: { padding: "12px 14px", border: "1px solid #d5e7dc", borderRadius: 12, background: "#f4faf6" },
      label: { color: "#557366" },
      value: { color: "#155b3c", fontWeight: 700 },
    },
  },
  userGroupCatalog: allUserGroups,
  orderCatalog: allOrders,
  permissionCatalog: ULTIMATE_COMPANY_PERMISSIONS,
  testId: "view-promotion-details-example",
};
