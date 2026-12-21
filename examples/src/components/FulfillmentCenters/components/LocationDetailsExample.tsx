import { LocationDetails } from "@simplishelf/opscards";
import { locationDetailsProps } from "../data/locationdetails-data";

export default function LocationDetailsExample(): JSX.Element {
  return <LocationDetails {...locationDetailsProps} />;
}
