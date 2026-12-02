import type { ComponentDoc } from "../../../types";

export const productSubDetailsComponentApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-sub-details-component",
  name: "ProductSubDetailsComponent",
  description: "Expandable product specifications, pricing, inventory locations, notes/rich HTML cards, and warranty/return policy dialogs extending OpsBaseComponentProps and OpsPolicyCallbacks.",
  tags: ["Product details", "Variant data", "Inventory", "Warranty", "Returns"],
  props: [
    { name: "data", type: "ProductSubDetailsComponentData", required: true, description: "Information rows, specifications, location inventory, optional long-form detail, notes, and policy HTML." },
    { name: "labels", type: "ProductSubDetailsComponentLabels", required: true, description: "Section titles, policy labels, discount templates, accessibility phrases, and inventory labels." },
    { name: "chips", type: "readonly (OpsChipSpec & { icon?: ReactNode })[]", required: false, description: "Optional status or attribute chips rendered alongside data.flags." },
    { name: "warrantyIcon / returnPolicyIcon", type: "ReactNode", required: false, description: "Optional custom icons for warranty and return policy buttons." },
    { name: "onWarrantyClick / onReturnPolicyClick / onPolicyClose", type: "callbacks (OpsPolicyCallbacks)", required: false, description: "Policy button click and modal close callbacks." },
    { name: "policyTestId", type: "string", required: false, default: '`${testId}-policy`', description: "Optional test id prefix for policy buttons and modal." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, default: 'testId: "product-sub-details"', description: "Standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// OpsBaseComponentProps, OpsPolicyCallbacks, OpsChipSpec, ProductSubDetailsComponentLabels

export interface ProductSubDetailsComponentProps
  extends OpsBaseComponentProps,
    OpsPolicyCallbacks {
  data: ProductSubDetailsComponentData;
  labels: ProductSubDetailsComponentLabels;
  chips?: readonly (OpsChipSpec & { icon?: ReactNode })[];
  warrantyIcon?: ReactNode;
  returnPolicyIcon?: ReactNode;
  policyTestId?: string;
}

export interface ProductSubDetailsComponentData {
  productInformation: ProductSubDetailsRow[];
  specifications: ProductSubDetailsRow[];
  colorValue?: string;
  pricing?: ProductSubDetailsPricing;
  descriptionHtml?: string | null;
  notes?: string | null;
  modificationHtml?: string | null;
  pickupLocations?: ProductSubDetailsLocation[];
  warrantyInformation?: string | null;
  returnPolicy?: string | null;
  returnWindowDays?: number;
  flags?: ProductSubDetailsFlag[];
}

export type ProductSubDetailsRowKind = "catalogPrice" | "variantDiscount" | "finalPrice" | "color" | "country";
export type ProductSubDetailsRow = [label: string, value: string, kind?: ProductSubDetailsRowKind, icon?: IconName];`,
  },
};
