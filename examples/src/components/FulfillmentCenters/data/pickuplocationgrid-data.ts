import serverPickupLocationsData from "../../../data/serverPickupLocations500.json";
export {
  tableGridLabels as pickupLocationGridLabelsConfig,
  pickupLocationExternalIdentifierOptions as pickupLocationGridExternalIdOptions,
} from "../../Tables/data";
export const samplePickupLocationGridPreviewRows = serverPickupLocationsData.slice(0, 10);
