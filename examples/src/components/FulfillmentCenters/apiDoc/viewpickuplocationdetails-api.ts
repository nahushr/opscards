import type { ComponentDoc } from "../../../types";

export const viewPickupLocationDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-pickup-location-details",
  name: "ViewPickupLocationDetails",
  description: "Read-only pickup location specifications, horizontal inventory summary, stocked products and packaging grids, operating notes, and Record activity with prop-driven card icons.",
  tags: ["Fulfillment", "Locations", "Details", "Read-only", "AuditTrail"],
  props: [
    { name: "data", type: "ViewPickupLocationData", required: true, description: "Location specs, address, facility contacts, stocked products/packages, and audit details." },
    { name: "labels", type: "ViewPickupLocationLabels", required: true, description: "Master card titles, captions, nested InventoryLocationCard labels, and audit copy." },
    { name: "icons", type: "ViewPickupLocationIcons", required: false, description: "Prop-driven icons for location, address, products, packages, notes, and audit cards." },
    { name: "productGrid / packageGrid", type: "ViewPickupLocationProductGridOptions / ViewPickupLocationPackageGridOptions", required: true, description: "Props for embedded ProductGrid and PackageGrid inventory sections." },
  ],
  dataSchema: {
    name: "ViewPickupLocationDetailsProps",
    description: "Fulfillment center read-only detail schema and embedded grid configuration.",
    typescriptInterface: `export interface ViewPickupLocationDetailsProps {
  data: ViewPickupLocationData;
  labels: ViewPickupLocationLabels;
  icons?: ViewPickupLocationIcons;
  productGrid: ViewPickupLocationProductGridOptions;
  packageGrid: ViewPickupLocationPackageGridOptions;
  className?: string;
}`,
    fields: [
      { name: "data", type: "ViewPickupLocationData", required: true, description: "Facility specifications, address, inventory metrics, products, packages, notes, and audit trail." },
      { name: "icons", type: "ViewPickupLocationIcons", required: false, description: "Optional card header icons." },
    ],
  },
};
