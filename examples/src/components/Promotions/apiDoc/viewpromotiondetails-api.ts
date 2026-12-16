import type { ComponentDoc } from "../../../types";

export const viewPromotionDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-promotion-details",
  name: "ViewPromotionDetails",
  description: "Full-width enterprise promotion details view with built-in default labels, offer terms, campaign lifecycle, audience eligibility, notes, and audit trail.",
  tags: ["Promotions", "Details", "Master Cards", "Discounts", "Vouchers"],
  props: [
    { name: "data", type: "ViewPromotionData", required: true, description: "Full promotion data object with promoCode, discountValue, isPercent, usageLimit, dates, and audit." },
    { name: "detailFields", type: "readonly OpsViewDetailField[]", required: false, description: "Cardless title/value rows supplied by the host, each with an optional semantic icon key or icon node." },
    { name: "labels", type: "Partial<ViewPromotionLabels>", required: false, description: "Optional overrides for section headings, subtitles, and audit labels (English defaults built in)." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` forwarded to root (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "ViewPromotionDetailsProps",
    description: "Read-only promotion campaign details contract.",
    typescriptInterface: `export interface ViewPromotionDetailsProps extends OpsBaseComponentProps {
  detailFields?: readonly OpsViewDetailField[];
  data: ViewPromotionData;
  labels?: Partial<ViewPromotionLabels>;
}`,
    fields: [
      { name: "data", type: "ViewPromotionData", required: true, description: "Campaign codes, discounts, limits, schedule, audience scope, and audit metadata." },
    ],
  },
};
