import type { ComponentDoc } from "../../../types";

export const viewProductDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-product-details",
  name: "ViewProductDetails",
  description: "Read-only schema-driven product, variant, policy, inventory, image, notes, and flat Record activity cards with prop-driven card/section icons.",
  tags: ["Product", "Details", "Variants", "Read-only", "AuditTrail"],
  props: [
    { name: "cards", type: "OpsViewCardConfig[]", required: false, description: "Schema-driven cards, icons, sections, field types, and repeatable variant cards." },
    { name: "data", type: "ViewProductDetailsData | Record<string, unknown>", required: true, description: "Product information, variants, prices, availability, inventory, photos, policies, notes, and audit metadata." },
    { name: "labels", type: "ViewProductDetailsLabels", required: false, description: "Section titles, field labels, audit copy, and empty values." },
    { name: "icons", type: "Record<string, OpsIconValue>", required: false, description: "Prop-driven icon registry keyed by card/section ID or semantic key (e.g. 'product-details', 'sell', 'notes', 'audit')." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Copy for the reusable product image gallery." },
    { name: "locationLabels", type: "ProductStockLocationListLabels", required: true, description: "Copy for inventory by pickup location." },
    { name: "expandedVariantIds / onExpandedVariantIdsChange", type: "readonly (string | number)[] / callback", required: false, description: "Controlled variant accordion state." },
    { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Logs variant toggles, gallery image clicks, and chip interactions." },
    { name: "className", type: "string", required: false, description: "Additional root CSS class." },
  ],
  dataSchema: {
    name: "ViewProductDetails Schema & Data",
    description: "Schema cards + icon mapping + read-only product payload rendered by ViewProductDetails.",
    typescriptInterface: `export interface ViewProductDetailsProps {
  cards?: readonly OpsViewCardConfig[];
  data: ViewProductDetailsData | Record<string, unknown>;
  labels?: ViewProductDetailsLabels;
  icons?: Record<string, OpsIconValue>;
  imageGalleryLabels: ProductImageGalleryLabels;
  locationLabels: ProductStockLocationListLabels;
  expandedVariantIds?: readonly (string | number)[];
  onExpandedVariantIdsChange?: (ids: readonly (string | number)[]) => void;
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
}`,
    fields: [
      { name: "cards[]", type: "OpsViewCardConfig[]", required: false, description: "Schema cards including icons and flat AuditTrail field rendering." },
      { name: "data", type: "ViewProductDetailsData", required: true, description: "Complete product, variants, location inventory, notes, createdBy/modifiedBy payload." },
    ],
  },
};
