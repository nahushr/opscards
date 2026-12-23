import type { ProspectLocationHoursCardProps } from "@simplishelf/opscards";

export const prospectLocationHoursCardProps: ProspectLocationHoursCardProps = {
  data: {
    address: "316 Congress Ave, Austin, TX 78701, United States",
    neighborhood: "Downtown Austin",
    street: "316 Congress Ave",
    city: "Austin",
    state: "Texas",
    postalCode: "78701",
    country: "United States",
    countryCode: "US",
    locatedIn: "Congress Avenue retail district",
    floor: "Ground floor",
    plusCode: "7784+9F Austin, Texas",
    location: { lat: 30.2659645, lng: -97.7438133 },
    openingHours: [
      { day: "Monday", hours: "10:00 AM – 6:00 PM" },
      { day: "Tuesday", hours: "10:00 AM – 6:00 PM" },
      { day: "Wednesday", hours: "10:00 AM – 6:00 PM" },
      { day: "Thursday", hours: "10:00 AM – 5:00 PM" },
      { day: "Friday", hours: "10:00 AM – 6:00 PM" },
      { day: "Saturday", hours: "10:00 AM – 6:00 PM" },
      { day: "Sunday", hours: "10:00 AM – 6:00 PM" },
    ],
    wasOpenAtScrapeTime: true,
    popularTimesLiveText: "Busy period",
    popularTimesLivePercent: 64,
    popularTimesHistogram: {
      weekdays: "Peak visits from 12 PM to 3 PM",
      weekend: "Steady traffic from 11 AM to 4 PM",
    },
    additionalInfo: {
      services: {
        "Curbside pickup": true,
        "In-store pickup": true,
        "In-store shopping": true,
        Delivery: false,
      },
      accessibility: {
        "Wheelchair accessible entrance": true,
        "Wheelchair accessible parking": true,
      },
      offerings: {
        "Men's clothing": true,
        "Outdoor gear": true,
      },
      amenities: {
        Restroom: true,
      },
      payments: {
        "Credit cards": true,
        "NFC mobile payments": true,
      },
      parking: {
        "Paid street parking": true,
      },
    },
  },
  layout: "showcase",
  testId: "prospect-location-hours-card-example",
};
