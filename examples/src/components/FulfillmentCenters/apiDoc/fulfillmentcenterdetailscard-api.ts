import type { ComponentDoc } from "../../../types";

export const fulfillmentCenterDetailsCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "fulfillment-center-details-card",
  name: "FulfillmentCenterDetailsCard",
  description: "Compact operational card for a fulfillment center, warehouse, or pickup hub, including contact, distance, address, and facility type.",
  tags: ["Fulfillment", "Warehouses", "Contacts", "Locations"],
  props: [
    { name: "location", type: "FulfillmentCenterLocationData", required: true, description: "Facility identity, address, contact details, and optional distance." },
    { name: "labels", type: "Partial<FulfillmentCenterDetailsCardLabels>", required: false, description: "Overrides for every fallback, distance, email, phone, and accessibility string." },
    { name: "proximityLabel", type: "string", required: false, description: "Optional display override for the distance badge." },
    { name: "showCard / showLocationName / showFacilityTag", type: "boolean", required: false, default: "true", description: "Controls the card frame, location heading, and facility type badge." },
    { name: "avatarUrl / tag", type: "string", required: false, description: "Overrides the contact avatar URL and facility badge text." },
    { name: "children", type: "ReactNode", required: false, description: "Optional content rendered inside the card." },
    { name: "className / style / testId / disabledBgCard", type: "string / CSSProperties / string / boolean", required: false, description: "Root class, styles, root test ID prefix, and outer frame setting. Descendant heading/value IDs are derived from this prefix." },
  ],
  dataSchema: {
    name: "FulfillmentCenterDetailsCardProps",
    description: "Expand location and address data to inspect every supported contact, facility, distance, and primitive address value. The card uses the supplied testId as a prefix for heading, address, and contact descendants.",
    typescriptInterface: `export interface FulfillmentCenterDetailsCardProps {
  location: FulfillmentCenterLocationData;
  labels?: Partial<FulfillmentCenterDetailsCardLabels>;
  proximityLabel?: string;
  showCard?: boolean;
  showLocationName?: boolean;
  showFacilityTag?: boolean;
  avatarUrl?: string;
  tag?: string;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  testId?: string;
  disabledBgCard?: boolean;
}

export interface FulfillmentCenterLocationData {
  pickupLocationId?: number | string;
  locationName?: string;
  name?: string;
  addressNickName?: string;
  facilityType?: string;
  address?: string | FulfillmentCenterAddressData;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string | number;
  contactAvatarUrl?: string;
  avatarUrl?: string;
  avatar?: string;
  role?: string;
  distanceMiles?: number;
  estimatedDistance?: boolean;
}

export interface FulfillmentCenterAddressData {
  addressId?: number | string;
  nickname?: string;
  addressNickName?: string;
  addressType?: string;
  isPrimary?: boolean;
  streetAddress?: string;
  streetAddress2?: string;
  streetAddress3?: string;
  street1?: string;
  street2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  countryCode?: string;
  nameOnAddress?: string;
  emailOnAddress?: string;
  phoneOnAddress?: string;
}

export interface FulfillmentCenterDetailsCardLabels {
  rootAriaLabelTemplate: string;
  locationFallbackTemplate: string;
  fallbackInitials: string;
  fallbackContactName: string;
  fallbackRole: string;
  fallbackTag: string;
  distanceTemplate: string;
  approximateDistanceTemplate: string;
  distanceUnit: string;
  defaultPhoneCountry: string;
  emailTitleTemplate: string;
  phoneTitleTemplate: string;
  countryFallbackLabel: string;
}
`,
    fields: [
      { name: "location", type: "FulfillmentCenterLocationData", required: true, description: "Expand facility identity, address, contact, and proximity values." },
      { name: "labels", type: "Partial<FulfillmentCenterDetailsCardLabels>", required: false, description: "Every label field is optional because the component supplies defaults." },
    ],
  },
};
