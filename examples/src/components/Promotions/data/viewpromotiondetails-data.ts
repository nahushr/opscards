import type { ViewPromotionData, ViewPromotionDetailsProps } from "@simplishelf/opscards";
import { fetchOrders, fetchPurchaseOrders, fetchUserGroups, fetchUsers } from "../../../services";

const sampleUsedUsers = fetchUsers({ start: 0, end: 5 });
const sampleTargetGroups = fetchUserGroups(0, 3).map((g) => g.name);
const sampleTargetUsers = sampleUsedUsers.slice(0, 3).map((u) => `${u.name} (${u.email})`);
const sampleUsedOrders = fetchOrders(0, 5);
const sampleUsedPurchaseOrders = fetchPurchaseOrders(0, 5);

export const samplePromotionData: ViewPromotionData = {
  promoId: 532,
  name: "Fall Outdoor Essentials 20% Off",
  promoCode: "FALL20-2026",
  description:
    "Special seasonal discount campaign offering 20% off all technical outerwear, fleece layers, and mountaineering packs for verified members and newsletter subscribers.",
  discountValue: 20,
  isPercent: true,
  currency: "USD",
  usageLimit: 500,
  redemptionCount: 184,
  refundGeneratedVoucher: false,
  startDate: "2026-09-01T00:00:00Z",
  expiryDate: "2026-11-30T23:59:59Z",
  status: "Active",
  isActive: true,
  isDeleted: false,
  scope: {
    channels: ["Online Storefront", "Mobile Application", "B2B Wholesale Portal", "Retail Showrooms"],
    customerGroups: sampleTargetGroups,
    targetUserGroups: sampleTargetGroups,
    targetUsers: sampleTargetUsers,
    applicableCategories: ["Outerwear & Shells", "Insulated Midlayers", "Mountaineering Packs", "Alpine Pants"],
    excludedCategories: ["Gift Cards", "Clearance Blowout", "Repair Services"],
    minimumPurchaseAmount: 50,
    maximumDiscountCap: 150,
    perCustomerLimit: 2,
  },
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
  testId: "view-promotion-details-example",
};
