/** Exact US-only address fixtures mirrored from Ultimate Company 2's Shippo test data. */
export const shippingTestAddresses = [
  { streetAddress: "1 Microsoft Way", city: "Redmond", state: "WA", postalCode: "98052", country: "US" },
  { streetAddress: "400 Broad St", city: "Seattle", state: "WA", postalCode: "98109", country: "US" },
  { streetAddress: "One Apple Park Way", city: "Cupertino", state: "CA", postalCode: "95014", country: "US" },
  { streetAddress: "965 Mission St", city: "San Francisco", state: "CA", postalCode: "94103", country: "US" },
  { streetAddress: "1600 Pennsylvania Avenue NW", city: "Washington", state: "DC", postalCode: "20500", country: "US" },
] as const;
