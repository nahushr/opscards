import type { ComponentDoc } from "../../../types";

export const viewPromotionDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-promotion-details",
  name: "ViewPromotionDetails",
  description: "Promotion details in two OpsCards schema-driven cards for offer terms and campaign schedule, with internal notes and embedded record activity.",
  tags: ["Promotions", "Details", "Master Cards", "Discounts", "Vouchers"],
  props: [
    { name: "data", type: "ViewPromotionData", required: true, description: "Full promotion data object with promoCode, discountValue, isPercent, usageLimit, dates, and audit." },
    { name: "detailFields", type: "readonly OpsViewDetailField[]", required: false, description: "Cardless title/value rows supplied by the host, each with an optional semantic icon key or icon node." },
    { name: "labels", type: "Partial<ViewPromotionLabels>", required: false, description: "Optional overrides for the two card headings, subtitles, notes label, and audit labels. Audience-scope labels are retained for compatibility but are no longer rendered." },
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
      { name: "data", type: "ViewPromotionData", required: true, description: "Campaign codes, discounts, purchase thresholds, redemption limits, schedule, internal notes, and audit metadata. Audience channels, groups, and categories are not displayed." },
    ],
  },
};
