import type { ComponentApiDoc } from "../../../types";

export const insurancePhotosCardApiDoc: ComponentApiDoc = {
  id: "insurance-photos-card", name: "InsurancePhotosCard", badge: "ORDER",
  description: "Select a shipment and manage its insurer-categorized evidence files.",
  props: [
    { name: "shipments", type: "InsuranceShipment[]", required: true, description: "Shipments and their Figural parcel IDs." },
    { name: "service", type: "InsuranceService", required: true, description: "Loads provider categories and manages evidence files." },
    { name: "card", type: "boolean", required: false, description: "Shows the padded, bordered background surface. Defaults to true." },
    { name: "showShipmentSelector", type: "boolean", required: false, description: "Shows the shipment selector when managing evidence for multiple shipments. Defaults to true." },
    { name: "accept", type: "string", required: false, description: "Optional accepted file types for the host's provider." },
    { name: "labels", type: "Partial<InsurancePhotosCardLabels>", required: false, description: "Overrides the card's text and guidance." },
    { name: "onShipmentChange", type: "(shipment: InsuranceShipment) => void", required: false, description: "Called when the selected shipment changes." },
  ],
};
