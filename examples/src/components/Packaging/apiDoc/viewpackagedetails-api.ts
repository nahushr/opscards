import type { ComponentDoc } from "../../../types";

export const viewPackageDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-package-details",
  name: "ViewPackageDetails",
  description: "Read-only package specifications, images, location inventory, notes, and created/modified Record activity audit details with prop-driven card icons.",
  tags: ["Packages", "Details", "Read-only", "AuditTrail"],
  props: [
    { name: "data", type: "ViewPackageDetailsData", required: true, description: "Package specifications, image sources, location inventory, notes, and audit metadata." },
    { name: "labels", type: "ViewPackageDetailsLabels", required: true, description: "All caller-supplied display copy and audit labels." },
    { name: "icons", type: "ViewPackageDetailsIcons", required: false, description: "Prop-driven icons for details, images, locations, notes, and audit cards." },
    { name: "imageGalleryLabels / locationLabels", type: "ProductImageGalleryLabels / ProductStockLocationListLabels", required: true, description: "Required gallery and inventory labels." },
  ],
  dataSchema: {
    name: "ViewPackageDetailsProps",
    description: "Complete read-only package detail payload, icons, and labels.",
    typescriptInterface: `export interface ViewPackageDetailsProps {
  data: ViewPackageDetailsData;
  labels: ViewPackageDetailsLabels;
  icons?: ViewPackageDetailsIcons;
  imageGalleryLabels: ProductImageGalleryLabels;
  locationLabels: ProductStockLocationListLabels;
}`,
    fields: [
      { name: "data", type: "ViewPackageDetailsData", required: true, description: "Dimensions, capacities, pricing, images, pickup location quantities, and audit timestamps." },
      { name: "icons", type: "ViewPackageDetailsIcons", required: false, description: "Optional card icon overrides (details, images, locations, notes, audit)." },
    ],
  },
};
