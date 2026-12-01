import type { ComponentDoc } from "../../../types";

export const productSubDetailsComponentApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-sub-details-component",
  name: "ProductSubDetailsComponent",
  description: "Variant-level catalog details including condition, dates, availability, inventory by pickup location, structured discount pricing, safety flags, notes, and policy dialogs.",
  tags: ["Product details", "Variant data", "Inventory", "Warranty", "Returns"],
  props: [
    { name: "data", type: "ProductSubDetailsComponentData", required: true, description: "Variant information, specifications, location inventory, optional long-form detail, notes, and warranty or return policy HTML." },
    { name: "labels", type: "ProductSubDetailsComponentLabels", required: true, description: "Section titles, policy labels, discount templates, accessibility phrases, and empty inventory copy." },
    { name: "chips", type: "readonly { label: string; tone?: GridChipTone; color?: string; icon?: ReactNode }[]", required: false, description: "Optional status or attribute chips rendered alongside data.flags." },
    { name: "warrantyIcon", type: "ReactNode", required: false, description: "Optional custom icon for the warranty policy button." },
    { name: "returnPolicyIcon", type: "ReactNode", required: false, description: "Optional custom icon for the return policy button." },
    { name: "onWarrantyClick", type: "(warrantyInformation?: string | null) => void", required: false, description: "Triggered when clicking the warranty policy button." },
    { name: "onReturnPolicyClick", type: "(returnPolicy?: string | null, returnWindowDays?: number) => void", required: false, description: "Triggered when clicking the return policy button." },
    { name: "onPolicyClose", type: "(policyId: \"warranty\" | \"returns\") => void", required: false, description: "Triggered when a policy modal closes." },
    { name: "style", type: "CSSProperties", required: false, description: "Optional inline style overrides for the root container." },
    { name: "testId", type: "string", required: false, description: "Root test id forwarded to flags, spec rows/labels/values, inventory, notes, and description sections." },
    { name: "policyTestId", type: "string", required: false, description: "Optional test id prefix for policy buttons and modal; defaults to `${testId}-policy`." },
  ],
  dataSchema: {
    typescriptInterface: `export interface ProductSubDetailsComponentProps {
  data: ProductSubDetailsComponentData;
  labels: ProductSubDetailsComponentLabels;
  chips?: readonly { label: string; tone?: GridChipTone; color?: string; icon?: ReactNode }[];
  warrantyIcon?: ReactNode;
  returnPolicyIcon?: ReactNode;
  onWarrantyClick?: (warrantyInformation?: string | null) => void;
  onReturnPolicyClick?: (returnPolicy?: string | null, returnWindowDays?: number) => void;
  onPolicyClose?: (policyId: "warranty" | "returns") => void;
  style?: CSSProperties;
  testId?: string;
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

export interface ProductSubDetailsComponentLabels {
  productInformationTitle: string;
  specificationsTitle: string;
  inventoryTitle: string;
  variantDescriptionTitle: string;
  modificationDetailsTitle: string;
  variantNotesTitle: string;
  policiesGroupLabel: string;
  warrantyLabel: string;
  warrantyTitle: string;
  warrantySubtitle: string;
  returnPolicyLabel: string;
  returnPolicyLabelWithDays: string;
  returnPolicyTitle: string;
  returnPolicySubtitle: string;
  returnWindowSubtitle: string;
  returnsUnavailableSubtitle: string;
  openPolicyAriaLabel: string;
  closePolicyAriaLabel: string;
  fallbackPolicyTitle: string;
  descriptionTitle: string;
  variantDiscountAriaLabel: string;
  discountPercentTemplate: string;
  discountAmountTemplate: string;
  countryFlagAriaLabel: string;
  inventoryListLabels: ProductStockLocationListLabels;
  booleanTrueLabel?: string;
  booleanFalseLabel?: string;
}

export type ProductSubDetailsRow = [label: string, value: string, kind?: ProductSubDetailsRowKind, icon?: IconName];

export interface ProductSubDetailsPricing {
  listPrice?: number | null;
  discount?: number | null;
  isDiscountPercent?: boolean;
  currency: string;
  locale?: string;
  finalPrice?: number | null;
}

export interface ProductSubDetailsLocation {
  name: string;
  quantity: number;
  packageQuantity?: number | null;
}

export interface ProductSubDetailsFlag {
  label: string;
  value?: boolean | string;
  tone?: GridChipTone;
}

export interface ProductStockLocationListLabels {
  title: string;
  locationSingular: string;
  locationPlural: string;
  productSingular: string;
  productPlural: string;
  packageSingular: string;
  packagePlural: string;
  productsLabel: string;
  packagesLabel: string;
  unavailableProductSummary: string;
  incompletePackageSummary: string;
  unknownCount: string;
  emptyText: string;
  summarySeparator: string;
  inventoryAriaLabel: string;
  dualCountAtLocationAriaLabel: string;
  productCountAtLocationAriaLabel: string;
  unavailableProductCountAtLocationAriaLabel: string;
  packageCountAtLocationAriaLabel: string;
}

export type ProductSubDetailsRowKind = "catalogPrice" | "variantDiscount" | "finalPrice" | "color" | "country";

export type GridChipTone =
  | "primary" | "info" | "success" | "warning" | "error"
  | "purple" | "neutral" | "teal" | "cyan" | "indigo" | "orange" | "slate"
  | "blue" | "green" | "amber" | "rose";

export type IconName =
  | "arrow-up-right"
  | "barcode"
  | "box"
  | "calendar"
  | "check"
  | "chevron-left"
  | "chevron-right"
  | "clock"
  | "currency"
  | "cube"
  | "globe"
  | "headset"
  | "mail"
  | "map-pin"
  | "package"
  | "palette"
  | "percent"
  | "phone"
  | "ruler"
  | "shirt"
  | "shield-check"
  | "spark"
  | "tag"
  | "trend"
  | "trash"
  | "user"
  | "weight";`,
  },
};
