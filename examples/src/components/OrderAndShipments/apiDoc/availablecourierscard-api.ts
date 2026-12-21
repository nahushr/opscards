import type { ComponentDoc } from "../../../types";

export const availableCouriersCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "available-couriers-card",
  name: "AvailableCouriersCard",
  description: "Compare carrier rates with live service options, delivery estimates, transit times, expandable full metadata, and built-in default labels.",
  tags: ["Carrier Rates", "Shipping Quotes", "Couriers", "Fulfillment"],
  props: [
    { name: "couriers / availableCouriers", type: "FulfillmentCourier[]", required: true, description: "List of shipping carrier rate quotes." },
    { name: "labels", type: "Partial<AvailableCouriersCardLabels>", required: false, description: "Optional overrides for visible, accessible, metadata, loading, and rate labels, including rawMetadataJsonLabels for the JSON tree and copy controls." },
    { name: "selectedCourier / defaultSelectedCourier", type: "FulfillmentCourier", required: false, description: "Controlled or uncontrolled initial carrier selection." },
    { name: "onSelectCourier", type: "(courier: FulfillmentCourier) => void", required: false, description: "Callback fired when selecting a carrier rate." },
    { name: "currency / card / showMetadata / sortByRate", type: "string / boolean", required: false, description: "Formatting and card presentation options." },
    { name: "showSelectedRate", type: "boolean", required: false, description: "Hides the selected courier's price when rendering a read-only selected courier summary." },
    { name: "className / style / dataTestId / testId", type: "string / CSSProperties / string", required: false, description: "Root layout class, style, and `data-testid` / `data-test-id` attribute." },
  ],
  dataSchema: {
    name: "AvailableCouriersCardProps",
    description: "Carrier quote options, metadata accordion labels, and selection callback.",
    typescriptInterface: `export interface AvailableCouriersCardProps<C extends FulfillmentCourier> {
  couriers?: readonly C[];
  labels?: Partial<AvailableCouriersCardLabels>;
  selectedCourier?: C | null;
  defaultSelectedCourier?: C;
  onSelectCourier?: (courier: C) => void;
  showSelectedRate?: boolean;
  currency?: string;
  card?: boolean;
  testId?: string;
}`,
    fields: [
      { name: "couriers[]", type: "FulfillmentCourier[]", required: true, description: "Carrier rate options with ETA, rating, and metadata." },
    ],
  },
};
