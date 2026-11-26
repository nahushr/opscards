import type { ComponentDoc } from "../../../types";

export const productSubDetailsComponentApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-sub-details-component",
  name: "ProductSubDetailsComponent",
  description: "Variant-level catalog details including condition, dates, availability, inventory by pickup location, structured discount pricing, safety flags, notes, and policy dialogs.",
  tags: ["Product details", "Variant data", "Inventory", "Warranty", "Returns"],
  props: [
    { name: "data", type: "ProductSubDetailsComponentData", required: true, description: "Variant information, specifications, location inventory, optional long-form detail, and warranty or return policy HTML." },
    { name: "labels", type: "ProductSubDetailsComponentLabels", required: true, description: "Section titles, policy labels, discount templates, accessibility phrases, and empty inventory copy." },
    { name: "onWarrantyClick", type: "(warrantyInformation?: string | null) => void", required: false, description: "Triggered when clicking the warranty policy button." },
    { name: "onReturnPolicyClick", type: "(returnPolicy?: string | null, returnWindowDays?: number) => void", required: false, description: "Triggered when clicking the return policy button." },
    { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Receives policy clicks, modal openings, and detail interactions." },
    { name: "testId / policyTestId", type: "string / string", required: false, description: "Optional test identifiers for the details region and policy controls." },
  ],
  dataSchema: {
    name: "ProductSubDetailsComponentProps",
    description: "Structured variant specification, pricing, pickup location inventory, and policy modal contract.",
    typescriptInterface: `export interface ProductSubDetailsComponentProps {
  data: ProductSubDetailsComponentData;
  labels: ProductSubDetailsComponentLabels;
  onWarrantyClick?: (warrantyInformation?: string | null) => void;
  onReturnPolicyClick?: (returnPolicy?: string | null, returnWindowDays?: number) => void;
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
  testId?: string;
  policyTestId?: string;
}`,
    fields: [
      { name: "data.productInformation / specifications", type: "Array<[string, string, string?]>", required: false, description: "Key-value pairs displayed in two-column structured grids." },
      { name: "data.pricing", type: "{ listPrice, discount, isDiscountPercent, currency, locale }", required: false, description: "Pricing breakdown rendered with discount badge." },
      { name: "data.pickupLocations", type: "ProductStockLocation[]", required: false, description: "Scrollable warehouse stock allocation list." },
      { name: "data.warrantyInformation / returnPolicy / returnWindowDays", type: "string / number", required: false, description: "Policy HTML surfaced inside interactive modal buttons." },
    ],
  },
};
