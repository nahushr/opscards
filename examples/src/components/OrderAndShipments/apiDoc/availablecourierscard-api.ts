import type { ComponentDoc } from "../../../types";

export const availableCouriersCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "available-couriers-card",
  name: "AvailableCouriersCard",
  description: "Compare carrier rates with live service options, delivery estimates, transit times, and expandable full metadata.",
  tags: ["Carrier Rates", "Shipping Quotes", "Couriers", "Fulfillment"],
  props: [
    { name: "couriers / availableCouriers", type: "FulfillmentCourier[]", required: true, description: "List of shipping carrier rate quotes." },
    { name: "labels", type: "AvailableCouriersCardLabels", required: true, description: "Visible, accessible, metadata, loading, and rate labels." },
    { name: "selectedCourier / defaultSelectedCourier", type: "FulfillmentCourier", required: false, description: "Controlled or uncontrolled initial carrier selection." },
    { name: "onSelectCourier", type: "(courier: FulfillmentCourier) => void", required: false, description: "Callback fired when selecting a carrier rate." },
    { name: "currency / card / showMetadata / sortByRate", type: "string / boolean", required: false, description: "Formatting and card presentation options." },
  ],
  dataSchema: {
    name: "AvailableCouriersCardProps",
    description: "Carrier quote options, metadata accordion labels, and selection callback.",
    typescriptInterface: `export interface AvailableCouriersCardProps<C extends FulfillmentCourier> {
  couriers: readonly C[];
  labels: AvailableCouriersCardLabels;
  selectedCourier?: C;
  defaultSelectedCourier?: C;
  onSelectCourier?: (courier: C) => void;
  currency?: string;
  card?: boolean;
}`,
    fields: [
      { name: "couriers[]", type: "FulfillmentCourier[]", required: true, description: "Carrier rate options with ETA, rating, and metadata." },
    ],
  },
};
