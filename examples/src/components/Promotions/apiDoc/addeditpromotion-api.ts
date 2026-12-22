import type { ComponentDoc } from "../../../types";

export const addEditPromotionApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-promotion",
  name: "AddEditPromotion",
  description: "Create or edit discount campaigns using OpsCards card shells and PolyForm sections for offer terms, schedule, and notes.",
  tags: ["Campaigns", "Promotions", "PolyForm", "Create", "Edit"],
  props: [
    { name: "mode / initialValues", type: '"add" | "edit" / AddEditPromotionInitialValues', required: false, description: "Select create or edit mode and optionally preload a promotion. Legacy date strings are accepted and normalized to date-time values." },
    { name: "onSubmit", type: "(values: AddEditPromotionValues) => void | Promise<void>", required: false, description: "Receives promotion terms, preserved scope data, target audience rules, notes, and start/expiry date-time values with IANA timezones." },
    { name: "onCancel / cancelLabel", type: "() => void / string", required: false, description: "Optional cancel action next to Fill test data and Submit." },
    { name: "testData", type: "AddEditPromotionInitialValues", required: false, description: "Payload used by Fill test data." },
    { name: "disabled / submitLabel / className / style / testId", type: "boolean / string / string / CSSProperties / string", required: false, description: "Disable editing, override submit label, apply root styles, or set `data-testid`/`data-test-id`." },
  ],
  dataSchema: {
    name: "AddEditPromotionProps",
    description: "Campaign creation/editing form contract.",
    typescriptInterface: `export interface AddEditPromotionProps {
  mode?: "add" | "edit";
  initialValues?: AddEditPromotionInitialValues;
  onSubmit?: (values: AddEditPromotionValues) => void | Promise<void>;
  testData?: AddEditPromotionInitialValues;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}`,
    fields: [
      { name: "startDate", type: "DateTimeValue", required: true, description: "Required date and time with an IANA timezone, submitted as `{ dateTime: Date | null, timezone: string }`. Legacy date strings can still be supplied as initial values." },
      { name: "expiryDate", type: "DateTimeValue", required: false, description: "Optional date and time with an IANA timezone, submitted as `{ dateTime: Date | null, timezone: string }`. Legacy date strings can still be supplied as initial values." },
      { name: "promoCode / name / discountValue", type: "string / string / number", required: true, description: "Core promotion offer terms." },
      { name: "scope", type: "AddEditPromotionScope", required: false, description: "Existing scope data is preserved through initial values and submission. Scope controls are not displayed in this form." },
    ],
  },
};
