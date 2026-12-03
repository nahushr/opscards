import type { ComponentDoc } from "../../../types";

export const viewPackageDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-package-details",
  name: "ViewPackageDetails",
  description: "Read-only full-width package specifications, images, location inventory, notes, and Record activity audit details extending OpsBaseComponentProps.",
  tags: ["Packages", "Details", "Read-only", "AuditTrail"],
  props: [
    { name: "data", type: "ViewPackageDetailsData", required: true, description: "Package specifications, image sources, location inventory, notes, and OpsAuditMetadata." },
    { name: "labels", type: "ViewPackageDetailsLabels", required: false, description: "Optional display copy overrides (built-in English defaults used when omitted)." },
    { name: "icons", type: "ViewPackageDetailsIcons", required: false, description: "Prop-driven icons for details, images, locations, notes, and audit cards." },
    { name: "imageGalleryLabels / locationLabels", type: "ProductImageGalleryLabels / ProductStockLocationListLabels", required: false, description: "Optional gallery and inventory label overrides (built-in English defaults used when omitted)." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, default: 'testId: "view-package-details"', description: "Hides outer white card frames (`disabledBgCard`), and forwards standard OpsBaseComponentProps layout and testability attributes across all cards and fields." },
  ],
  dataSchema: {
    name: "ViewPackageDetailsProps",
    description: "Complete read-only package detail payload, icons, and optional labels.",
    typescriptInterface: `export interface ViewPackageDetailsProps extends OpsBaseComponentProps {
  data: ViewPackageDetailsData;
  labels?: ViewPackageDetailsLabels;
  icons?: ViewPackageDetailsIcons;
  imageGalleryLabels?: ProductImageGalleryLabels;
  locationLabels?: ProductStockLocationListLabels;
}`,
    fields: [
      { name: "data", type: "ViewPackageDetailsData", required: true, description: "Dimensions, capacities, pricing, images, pickup location quantities, and audit timestamps." },
      { name: "icons", type: "ViewPackageDetailsIcons", required: false, description: "Optional card icon overrides (details, images, locations, notes, audit)." },
    ],
  },
};
