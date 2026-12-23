import type { ComponentDoc } from "../../../types";

export const googleMapsDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "google-maps-details",
  name: "GoogleMapsDetails",
  description: "Reusable Google Maps business details with the search query, map identifiers, star rating, review count, and listing link.",
  tags: ["Customer", "Prospects", "Google Maps"],
  props: [
    { name: "data", type: "GoogleMapsDetailsData", required: true, description: "Google Maps search and business metadata. Rating and review count render as a star score and count chip." },
    { name: "labels", type: "Partial<GoogleMapsDetailsLabels>", required: false, description: "Overrides for visible labels, empty text, and listing link text." },
    { name: "icons", type: "Partial<GoogleMapsDetailsIcons>", required: false, description: "Optional React node overrides for the title, search, identifiers, and listing link icons." },
    { name: "embedded", type: "boolean", required: false, description: "Uses a compact borderless layout for a DataGrid cell. Defaults to false." },
    { name: "onListingClick", type: "(data: GoogleMapsDetailsData) => void", required: false, description: "Runs when the Google Maps listing link is activated." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root styling and test selector." },
  ],
  dataSchema: {
    name: "GoogleMapsDetailsData",
    description: "Google Maps fields returned for a discovered business.",
    typescriptInterface: `export interface GoogleMapsDetailsData {
  searchQuery?: string;
  placeId?: string | number;
  cid?: string | number;
  rating?: number;
  reviewCount?: number;
  googleMapsUrl?: string;
}`,
    fields: [
      { name: "searchQuery", type: "string", required: false, description: "Search phrase used to discover the business." },
      { name: "placeId / cid", type: "string | number", required: false, description: "Google Maps place identifiers displayed as chips." },
      { name: "rating / reviewCount", type: "number", required: false, description: "Rating from zero to five and the number of reviews." },
      { name: "googleMapsUrl", type: "string", required: false, description: "Google Maps listing URL rendered as an external link." },
    ],
  },
};
