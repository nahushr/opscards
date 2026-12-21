export interface LocationDetailsAddress {
  streetAddress?: string;
  streetAddress2?: string;
  streetAddress3?: string;
  street1?: string;
  street2?: string;
  city?: string;
  state?: string;
  province?: string;
  postalCode?: string;
  zip?: string;
  country?: string;
  countryCode?: string;
  nameOnAddress?: string;
  emailOnAddress?: string;
  phoneOnAddress?: string | number;
  addressNickName?: string;
  nickname?: string;
}

export interface LocationDetailsData {
  pickupLocationId?: number | string;
  locationName?: string;
  name?: string;
  addressNickName?: string;
  facilityType?: string;
  country?: string;
  countryCode?: string;
  address?: string | LocationDetailsAddress | null;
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

export const DEFAULT_LOCATION_DETAILS_LABELS: LocationDetailsLabels = {
  rootAriaLabelTemplate: "Fulfillment center details for {name}",
  locationFallbackTemplate: "Pickup location {locationId}",
  fallbackInitials: "FC",
  fallbackContactName: "Facility manager",
  fallbackRole: "Operations",
  fallbackTag: "Fulfillment Center",
  distanceTemplate: "{distance} {unit} away",
  approximateDistanceTemplate: "~{distance} {unit} away",
  distanceUnit: "mi",
  defaultPhoneCountry: "US",
  emailTitleTemplate: "Email {email}",
  phoneTitleTemplate: "Call {phone}",
  countryFallbackLabel: "United States",
};

export interface LocationDetailsLabels {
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

function interpolate(template: string | undefined, values: Record<string, string | number>, fallbackTemplate = ""): string {
  return (template ?? fallbackTemplate).replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

/** Display label for fulfillment center and pickup location details. */
export function getLocationDetailsLabel(location: {
  pickupLocationId?: number | string;
  locationName?: string;
  name?: string;
  addressNickName?: string;
}, labels: LocationDetailsLabels): string {
  return location.locationName?.trim() || location.addressNickName?.trim() ||
    location.name?.trim() || interpolate(labels.locationFallbackTemplate, {
      locationId: location.pickupLocationId ?? "",
    }, "Pickup location {locationId}");
}

