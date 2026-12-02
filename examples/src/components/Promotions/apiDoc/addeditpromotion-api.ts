import type { ComponentDoc } from "../../../types";

export const addEditPromotionApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-promotion",
  name: "AddEditPromotion",
  description: "Create or edit discount campaigns using OpsCards card shells and PolyForm sections for offer terms, schedule, audience rules, and notes.",
  tags: ["Campaigns", "Promotions", "PolyForm", "Create", "Edit"],
  props: [
    { name: "mode / initialValues", type: '"add" | "edit" / Partial<AddEditPromotionValues>', required: false, description: "Select create or edit mode and optionally preload a promotion." },
    { name: "onSubmit", type: "(values: AddEditPromotionValues) => void | Promise<void>", required: false, description: "Receives promotion terms, schedule, audience scope, redemption rules, and notes." },
    { name: "onCancel / cancelLabel", type: "() => void / string", required: false, description: "Optional cancel action next to Fill test data and Submit." },
    { name: "testData", type: "Partial<AddEditPromotionValues>", required: false, description: "Payload used by Fill test data." },
    { name: "disabled / submitLabel / className / style / testId", type: "boolean / string / string / CSSProperties / string", required: false, description: "Disable editing, override submit label, apply root styles, or set `data-testid`/`data-test-id`." },
  ],
  dataSchema: {
    name: "AddEditPromotionProps",
    description: "Campaign creation/editing form contract.",
    typescriptInterface: `export interface AddEditPromotionProps {
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditPromotionValues>;
  onSubmit?: (values: AddEditPromotionValues) => void | Promise<void>;
  testData?: Partial<AddEditPromotionValues>;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}`,
    fields: [
      { name: "promoCode / name / discountValue", type: "string / string / number", required: true, description: "Core promotion offer terms." },
      { name: "scope", type: "AddEditPromotionScope", required: false, description: "Channels, customer groups, categories, and purchase limits." },
    ],
  },
};
