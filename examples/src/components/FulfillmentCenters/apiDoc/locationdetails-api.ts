import type { ComponentDoc } from "../../../types";

export const locationDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "location-details",
  name: "LocationDetails",
  description: "Responsive facility identity, contact and address details for location grids and containing cards.",
  tags: ["Fulfillment", "Locations", "Grid"],
  props: [
    { name: "location", type: "LocationDetailsData", required: true, description: "Location identity, contact and postal address." },
    { name: "labels", type: "Partial<LocationDetailsLabels>", required: false, description: "Override fallback and accessible labels." },
    { name: "showCard", type: "boolean", required: false, default: "true", description: "Show a bordered card frame. Grids render the unframed version." },
    { name: "proximityLabel", type: "string", required: false, description: "Override the distance label." },
    { name: "showFacilityTag", type: "boolean", required: false, default: "false", description: "Show the facility type beside the name." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root styling and test identifier." },
  ],
  dataSchema: {
    name: "LocationDetailsProps",
    description: "LocationDetails accepts the shared fulfillment center location and label contracts.",
    typescriptInterface: `export interface LocationDetailsProps extends OpsBaseComponentProps {
  location: LocationDetailsData;
  labels?: Partial<LocationDetailsLabels>;
  showFacilityTag?: boolean;
  showCard?: boolean;
  proximityLabel?: string;
}`,
    fields: [
      { name: "location", type: "LocationDetailsData", required: true, description: "Facility name, contact information and address." },
    ],
  },
};
