import type { FulfillmentCenterDetailsCardLabels } from "@simplishelf/opscards";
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

export const sampleFulfillmentCenterLocation = {
  pickupLocationId: 81,
  locationName: "Austin Distribution Center",
  facilityType: "Regional Fulfillment Hub",
  contactName: "Elena Rostova",
  contactEmail: "elena.rostova@simplishelf.com",
  contactPhone: "+1 (512) 555-0184",
  role: "Hub Operations Lead",
  distanceMiles: 14.2,
  address: {
    streetAddress: "1400 Logistics Parkway",
    streetAddress2: "Dock Bays 12-18",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
  },
};


