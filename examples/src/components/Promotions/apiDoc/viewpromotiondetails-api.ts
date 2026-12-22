import type { ComponentDoc } from "../../../types";

export const viewPromotionDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-promotion-details",
  name: "ViewPromotionDetails",
  description: "Promotion details in two OpsCards schema-driven cards for offer terms and campaign schedule, with internal notes and embedded record activity.",
  tags: ["Promotions", "Details", "Master Cards", "Discounts", "Vouchers"],
  props: [
    { name: "data", type: "ViewPromotionData", required: true, description: "Full promotion data object with promoCode, discountValue, isPercent, schedule, and audit. Redeemed-user rows can provide promoUseCount." },
    { name: "detailFields", type: "readonly OpsViewDetailField[]", required: false, description: "Cardless title/value rows supplied by the host, each with an optional semantic icon key or icon node." },
    { name: "labels", type: "Partial<ViewPromotionLabels>", required: false, description: "Optional overrides for the same offer fields as AddEditPromotion, schedule, notes, audit, and redeemed-user usage labels." },
    { name: "fieldStyles", type: "ViewPromotionDetailsFieldStyles", required: false, description: "Per-field card, label, and value CSS overrides for start date, expiry date, status, and activation." },
    { name: "icons", type: "ViewPromotionDetailsIcons", required: false, description: "Optional OpsCards icon overrides for the two cards, their label/value rows, and record activity." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` forwarded to root (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "ViewPromotionDetailsProps",
    description: "Read-only promotion campaign details contract.",
    typescriptInterface: `export interface ViewPromotionDetailsProps extends OpsBaseComponentProps {
  detailFields?: readonly OpsViewDetailField[];
  data: ViewPromotionData;
  labels?: Partial<ViewPromotionLabels>;
  icons?: ViewPromotionDetailsIcons;
}`,
    fields: [
      { name: "data", type: "ViewPromotionData", required: true, description: "Campaign codes, discounts, schedule, internal notes, redeemed users, and audit metadata. Audience channels, groups, and categories are not displayed." },
      { name: "usedByUsers[].promoUseCount", type: "number", required: false, description: "Number of times each redeemed user applied the promotion. Remaining uses are calculated from the user's perCustomerLimit in userPromoRules or scope.perCustomerLimit." },
      { name: "fieldStyles", type: "ViewPromotionDetailsFieldStyles", required: false, description: "Per-field tile, label, and value styles. Each field accepts standard React CSS properties." },
    ],
  },
};
