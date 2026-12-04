import type { ComponentDoc } from "../../../types";

export const productSubDetailsComponentApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-sub-details-component",
  name: "ProductSubDetailsComponent",
  description: "Expandable product specifications, pricing, inventory locations, notes/rich HTML cards, and warranty/return policy dialogs extending OpsBaseComponentProps and OpsPolicyCallbacks.",
  tags: ["Product details", "Variant data", "Inventory", "Warranty", "Returns"],
  props: [
    { name: "data", type: "ProductSubDetailsComponentData", required: true, description: "Information rows, specifications, location inventory, optional long-form detail, notes, and policy HTML." },
    { name: "labels", type: "ProductSubDetailsComponentLabels", required: true, description: "Section titles, policy labels, discount templates, accessibility phrases, and inventory labels." },
    { name: "inventoryDialog", type: "PickupLocationInventoryDialogOptions", required: false, description: "Configures the location-scoped Products and Packages modal opened from inventory count chips." },
    { name: "chips", type: "readonly (OpsChipSpec & { icon?: ReactNode })[]", required: false, description: "Optional status or attribute chips rendered alongside data.flags." },
    { name: "warrantyIcon / returnPolicyIcon", type: "ReactNode", required: false, description: "Optional custom icons for warranty and return policy buttons." },
    { name: "onWarrantyClick / onReturnPolicyClick / onPolicyClose", type: "callbacks (OpsPolicyCallbacks)", required: false, description: "Policy button click and modal close callbacks." },
    { name: "policyTestId", type: "string", required: false, default: '`${testId}-policy`', description: "Optional test id prefix for policy buttons and modal." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, default: 'testId: "product-sub-details"', description: "Standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    name: "ProductSubDetailsComponent props and data",
    description: "Complete component props and expanded product-information rows, specification rows, pricing, flags, locations, labels, inventory labels, and leaf value types.",
    typescriptInterface: `export interface ProductSubDetailsComponentProps extends OpsBaseComponentProps, ProductPolicyCallbacks {
  data: ProductSubDetailsComponentData;
  labels: ProductSubDetailsComponentLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  chips?: readonly (OpsChipSpec & { icon?: ReactNode })[];
  warrantyIcon?: ReactNode; returnPolicyIcon?: ReactNode; policyTestId?: string; framed?: boolean;
  className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean;
}
export interface ProductPolicyCallbacks {
  onWarrantyClick?: (warrantyInformation?: string | null, item?: unknown) => void;
  onReturnPolicyClick?: (returnPolicy?: string | null, returnWindowDays?: number, item?: unknown) => void;
  onPolicyClose?: (policyId: "warranty" | "returns") => void;
}
export interface ProductSubDetailsComponentData {
  productInformation: ProductSubDetailsRow[];
  specifications: ProductSubDetailsRow[];
  colorValue?: string;
  pricing?: ProductSubDetailsPricing;
  descriptionHtml?: string | null; notes?: string | null; modificationHtml?: string | null;
  pickupLocations?: ProductSubDetailsLocation[];
  warrantyInformation?: string | null; returnPolicy?: string | null; returnWindowDays?: number;
  flags?: ProductSubDetailsFlag[];
}
export type ProductSubDetailsRowKind = "catalogPrice" | "variantDiscount" | "finalPrice" | "color" | "country";
export type ProductSubDetailsRow = [label: string, value: string, kind?: ProductSubDetailsRowKind, icon?: IconName];
export interface ProductSubDetailsLocation { id?: string | number; name: string; quantity: number; packageQuantity?: number | null; }
export interface ProductSubDetailsPricing {
  listPrice?: number | null; discount?: number | null; isDiscountPercent?: boolean; currency: string; locale?: string; finalPrice?: number | null;
}
export interface ProductSubDetailsFlag { label: string; value?: boolean | string; tone?: GridChipTone; }
export interface ProductSubDetailsComponentLabels {
  productInformationTitle: string; specificationsTitle: string; inventoryTitle: string; variantDescriptionTitle: string;
  modificationDetailsTitle: string; variantNotesTitle: string; policiesGroupLabel: string; warrantyLabel: string;
  warrantyTitle: string; warrantySubtitle: string; returnPolicyLabel: string; returnPolicyLabelWithDays: string;
  returnPolicyTitle: string; returnPolicySubtitle: string; returnWindowSubtitle: string; returnsUnavailableSubtitle: string;
  openPolicyAriaLabel: string; closePolicyAriaLabel: string; fallbackPolicyTitle: string; descriptionTitle: string;
  variantDiscountAriaLabel: string; discountPercentTemplate: string; discountAmountTemplate: string; countryFlagAriaLabel: string;
  inventoryListLabels: ProductStockLocationListLabels; booleanTrueLabel?: string; booleanFalseLabel?: string;
}
export interface ProductStockLocationListLabels {
  title: string; locationSingular: string; locationPlural: string; productSingular: string; productPlural: string;
  packageSingular: string; packagePlural: string; productsLabel: string; packagesLabel: string;
  unavailableProductSummary: string; incompletePackageSummary: string; unknownCount: string; emptyText: string;
  summarySeparator: string; inventoryAriaLabel: string; dualCountAtLocationAriaLabel: string;
  productCountAtLocationAriaLabel: string; unavailableProductCountAtLocationAriaLabel: string; packageCountAtLocationAriaLabel: string;
}
export interface OpsChipSpec { text?: string; label?: string; color?: string; tone?: GridChipTone; variant?: "soft" | "outlined" | "solid"; }
export type GridChipTone = "primary" | "info" | "success" | "warning" | "error" | "purple" | "neutral" | "teal" | "cyan" | "indigo" | "orange" | "slate" | "blue" | "green" | "amber" | "rose";
export interface OpsBaseComponentProps { className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean; }
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export interface ReactElement { type: string | Function; props: Record<string, unknown>; key?: string | null; }
export type IconName = string;`,
  },
};
