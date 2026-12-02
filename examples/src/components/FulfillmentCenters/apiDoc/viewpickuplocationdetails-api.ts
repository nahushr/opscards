import type { ComponentDoc } from "../../../types";

export const viewPickupLocationDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-pickup-location-details",
  name: "ViewPickupLocationDetails",
  description: "Full-width read-only pickup location specifications, horizontal inventory summary, stocked products and packaging grids, operating notes, and Record activity with defaultable labels and prop-driven icons.",
  tags: ["Fulfillment", "Locations", "Details", "Read-only", "AuditTrail"],
  props: [
    { name: "data", type: "ViewPickupLocationData", required: true, description: "Location specs, address, facility contacts, stocked products/packages, and audit details." },
    { name: "labels", type: "Partial<ViewPickupLocationLabels>", required: false, description: "Optional overrides for master card titles, captions, nested InventoryLocationCard labels, and audit copy." },
    { name: "icons", type: "ViewPickupLocationIcons", required: false, description: "Prop-driven icons for location, address, products, packages, notes, and audit cards." },
    { name: "productGrid / packageGrid", type: "ViewPickupLocationProductGridOptions / ViewPickupLocationPackageGridOptions", required: false, description: "Optional config for embedded ProductGrid and PackageGrid inventory sections." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` forwarded to the full-width root and card sections." },
  ],
  dataSchema: {
    name: "ViewPickupLocationDetailsProps",
    description: "Fulfillment center read-only detail schema and embedded grid configuration.",
    typescriptInterface: `export interface ViewPickupLocationDetailsProps extends OpsBaseComponentProps {
  data: ViewPickupLocationData;
  labels?: Partial<ViewPickupLocationLabels>;
  icons?: ViewPickupLocationIcons;
  productGrid?: ViewPickupLocationProductGridOptions;
  packageGrid?: ViewPickupLocationPackageGridOptions;
}`,
    fields: [
      { name: "data", type: "ViewPickupLocationData", required: true, description: "Facility specifications, address, inventory metrics, products, packages, notes, and audit trail." },
      { name: "icons", type: "ViewPickupLocationIcons", required: false, description: "Optional card header icons." },
    ],
  },
};
