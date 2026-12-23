import type { GoogleMapsDetailsProps } from "@simplishelf/opscards";
import { toast } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const googleMapsDetailsProps: GoogleMapsDetailsProps = {
  data: {
    searchQuery: "outdoor retailers in Austin",
    placeId: "ChIJ00001001x002",
    cid: "380000000000000001",
    rating: 4.6,
    reviewCount: 84,
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Northstar+Retail+Group+Austin",
  },
  testId: "google-maps-details-example",
  onListingClick: (data) => {
    logToShowcaseConsole(`[GoogleMapsDetails] listing click: ${JSON.stringify(data)}`);
    toast.info("Opening the Google Maps listing");
  },
};
