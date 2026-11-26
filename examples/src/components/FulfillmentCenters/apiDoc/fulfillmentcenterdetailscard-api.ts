import type { ComponentDoc } from "../../../types";

export const fulfillmentCenterDetailsCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "fulfillment-center-details-card",
  name: "FulfillmentCenterDetailsCard",
  description: "Compact operational card for fulfillment centers, warehouses, and pickup hubs featuring on-site contact identity, proximity distance, address, and facility tag.",
  tags: ["Fulfillment", "Warehouses", "Contacts", "Locations"],
  props: [
    { name: "location", type: "FulfillmentCenterLocationData", required: true, description: "Facility title, facility type tag, street address, distance, and on-site contact details." },
    { name: "labels", type: "FulfillmentCenterDetailsCardLabels", required: true, description: "Caller-owned fallback copy, distance unit, and phone/email templates." },
    { name: "showCard / showLocationName / showFacilityTag", type: "boolean", required: false, default: "true", description: "Controls outer card frame, heading, and facility badge visibility." },
    { name: "proximityLabel / tag / avatarUrl", type: "string", required: false, description: "Optional proximity override, tag override, and contact avatar URL." },
    { name: "testId", type: "string", required: false, description: "Optional root test ID." },
  ],
  dataSchema: {
    name: "FulfillmentCenterDetailsCardProps",
    description: "Warehouse contact & address data plus required localization labels.",
    typescriptInterface: `export interface FulfillmentCenterDetailsCardProps {
  location: FulfillmentCenterLocationData;
  labels: FulfillmentCenterDetailsCardLabels;
  proximityLabel?: string;
  showCard?: boolean;
  showLocationName?: boolean;
  showFacilityTag?: boolean;
  avatarUrl?: string;
  tag?: string;
  testId?: string;
}`,
    fields: [
      { name: "location.locationName / facilityType / address", type: "string / object", required: false, description: "Warehouse identity and shipping address." },
      { name: "location.contactName / contactEmail / contactPhone", type: "string", required: false, description: "Primary on-site contact information." },
    ],
  },
};
