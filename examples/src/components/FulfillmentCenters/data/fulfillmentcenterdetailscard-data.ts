import type { FulfillmentCenterDetailsCardLabels, FulfillmentCenterDetailsCardProps } from "@simplishelf/opscards";
import { fetchPickupLocations } from "../../../services";

export const sampleFulfillmentCenterDetailsCardLabels: FulfillmentCenterDetailsCardLabels = {
  rootAriaLabelTemplate: "Fulfillment center details for {name}",
  locationFallbackTemplate: "Pickup location {locationId}",
  fallbackInitials: "FC",
  fallbackContactName: "Receiving desk",
  fallbackRole: "On-site Contact",
  fallbackTag: "Fulfillment Hub",
  distanceTemplate: "{distance} {unit} away",
  approximateDistanceTemplate: "Approx. {distance} {unit} away",
  distanceUnit: "mi",
  defaultPhoneCountry: "US",
  emailTitleTemplate: "Email {email}",
  phoneTitleTemplate: "Call {phone}",
  countryFallbackLabel: "Country",
};

const loc = fetchPickupLocations({ start: 0, end: 1 })[0];
if (!loc) {
  throw new Error("mockPickupLocationService returned no pickup location records.");
}

export const sampleFulfillmentCenterLocation = loc.fulfillmentCenterLocation;

export const fulfillmentCenterDetailsCardProps: FulfillmentCenterDetailsCardProps = {
  location: sampleFulfillmentCenterLocation,
  labels: sampleFulfillmentCenterDetailsCardLabels,
  showCard: true,
  showLocationName: true,
  showFacilityTag: true,
  testId: "fulfillment-center-details-card-example",
  style: { width: "min(100%, 520px)" },
};


