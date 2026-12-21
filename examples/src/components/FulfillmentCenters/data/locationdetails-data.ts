import type { LocationDetailsLabels, LocationDetailsProps } from "@simplishelf/opscards";

export const locationDetailsProps: LocationDetailsProps = {
  location: {
    locationName: "Austin DC · Z01",
    facilityType: "Distribution center",
    contactName: "Sofia Bennett",
    contactEmail: "sofia.bennett@example.com",
    contactPhone: "+1 512 555 0140",
    role: "Operations",
    address: {
      streetAddress: "1400 Logistics Parkway",
      streetAddress2: "Receiving Dock Bays 10–14",
      city: "Austin",
      state: "TX",
      postalCode: "78701",
      country: "United States",
      countryCode: "US",
    },
  },
  showFacilityTag: true,
  showCard: true,
  style: { maxWidth: 600 },
};

export const sampleLocationDetailsLabels: LocationDetailsLabels = {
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

