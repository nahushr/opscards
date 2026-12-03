import type { ComponentDoc } from "../../../types";

export const packageAccordionListApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "package-accordion-list",
  name: "PackageAccordionList",
  description: "Expandable packaging carton cards detailing box dimensions, tare and packed weights, cost summary, and per-carton product allocations.",
  tags: ["Packaging", "Cartons", "Accordion", "Fulfillment"],
  props: [
    { name: "packages / items", type: "readonly PackageAccordionItem[]", required: false, description: "Array of carton items with dimensions, weights, costs, and packed product lines." },
    { name: "currency / locale", type: "string / string", required: false, default: '"USD" / "en-US"', description: "Currency and locale formatting options." },
    { name: "labels", type: "Partial<PackageAccordionLabels>", required: false, description: "Localized overrides for accordion labels and empty state." },
    { name: "defaultExpanded", type: "boolean | number | string | readonly (number | string)[]", required: false, description: "Controls which carton accordions start expanded." },
    { name: "accordionMode", type: "boolean", required: false, default: "false", description: "Closes other cartons when expanding a new carton." },
    { name: "onToggle", type: "(item: PackageAccordionItem, index: number, isOpen: boolean) => void", required: false, description: "Callback fired when expanding or collapsing any carton." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, default: 'testId: "package-accordion-list"', description: "Hides outer white background card frame (`disabledBgCard`), and forwards standard layout and testability attributes." },
  ],
  dataSchema: {
    name: "PackageAccordionListProps",
    description: "Expandable carton allocation structure with product lines and cost breakdown.",
    typescriptInterface: `export interface PackageAccordionListProps {
  packages?: readonly PackageAccordionItem[];
  items?: readonly PackageAccordionItem[];
  currency?: string;
  locale?: string;
  labels?: Partial<PackageAccordionLabels>;
  defaultExpanded?: boolean | number | string | readonly (number | string)[];
  accordionMode?: boolean;
  onToggle?: (item: PackageAccordionItem, index: number, isOpen: boolean) => void;
}`,
    fields: [
      { name: "packages[].packageName / packageType / dimensions", type: "string", required: false, description: "Carton title, classification, and dimensional spec." },
      { name: "packages[].products", type: "PackageAccordionProductItem[]", required: false, description: "SKUs packed inside the carton." },
    ],
  },
};
