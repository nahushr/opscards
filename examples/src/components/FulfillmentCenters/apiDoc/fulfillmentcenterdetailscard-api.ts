import type { ComponentDoc } from "../../../types";

export const fulfillmentCenterDetailsCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "fulfillment-center-details-card",
  name: "FulfillmentCenterDetailsCard",
  description: "Compact operational card for fulfillment centers, warehouses, and pickup hubs featuring on-site contact identity, proximity distance, address, and facility tag.",
  tags: ["Fulfillment", "Warehouses", "Contacts", "Locations"],
  props: [
    { name: "location", type: "FulfillmentCenterLocationData", required: true, description: "Facility title, facility type tag, street address, distance, and on-site contact details." },
    { name: "labels", type: "Partial<FulfillmentCenterDetailsCardLabels>", required: false, description: "Optional overrides for fallback copy, distance unit, and phone/email templates." },
    { name: "showCard / disabledBgCard / showLocationName / showFacilityTag", type: "boolean", required: false, default: "showCard: true, disabledBgCard: false", description: "Controls outer card frame (`disabledBgCard` hides the background white card), heading, and facility badge visibility." },
    { name: "proximityLabel / tag / avatarUrl", type: "string", required: false, description: "Optional proximity override, tag override, and contact avatar URL." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` (`data-testid` and `data-test-id`)." },
  ],
  dataSchema: {
    name: "FulfillmentCenterDetailsCardProps",
    description: "Warehouse contact & address data plus optional localization label overrides.",
    typescriptInterface: `export interface FulfillmentCenterDetailsCardProps extends OpsBaseComponentProps {
  location: FulfillmentCenterLocationData;
  labels?: Partial<FulfillmentCenterDetailsCardLabels>;
  proximityLabel?: string;
  showCard?: boolean;
  showLocationName?: boolean;
  showFacilityTag?: boolean;
  avatarUrl?: string;
  tag?: string;
}`,
    fields: [
      { name: "location.locationName / facilityType / address", type: "string / object", required: false, description: "Warehouse identity and shipping address." },
      { name: "location.contactName / contactEmail / contactPhone", type: "string", required: false, description: "Primary on-site contact information." },
    ],
  },
};
