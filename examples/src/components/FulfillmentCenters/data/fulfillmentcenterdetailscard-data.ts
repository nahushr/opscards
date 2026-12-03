import type { FulfillmentCenterDetailsCardLabels } from "@simplishelf/opscards";
import { mockPickupLocationService } from "../../../services";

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

const loc = mockPickupLocationService.getAllRowsSnapshot()[0];
if (!loc) {
  throw new Error("mockPickupLocationService returned no pickup location records.");
}

export const sampleFulfillmentCenterLocation = {
  pickupLocationId: loc.pickupLocationId,
  locationName: String(loc.locationName),
  facilityType: String(loc.facilityType),
  contactName: [loc.contact?.firstName, loc.contact?.lastName].filter(Boolean).join(" "),
  contactEmail: String(loc.contact.email),
  contactPhone: String(loc.contact.phone),
  role: String(loc.contact.role),
  distanceMiles: 14.2,
  address: {
    streetAddress: String(loc.address.streetAddress),
    streetAddress2: String(loc.address.streetAddress2 ?? ""),
    city: String(loc.address.city),
    state: String(loc.address.state),
    postalCode: String(loc.address.postalCode),
    country: String(loc.address.country),
  },
};


