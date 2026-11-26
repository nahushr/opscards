import { pickupLocationExternalIdentifierOptions, tableGridLabels } from "../../Tables/data";
import serverPickupLocationsData from "../../../data/serverPickupLocations500.json";
export const pickupLocationGridLabelsConfig = tableGridLabels;
export const pickupLocationGridExternalIdOptions = pickupLocationExternalIdentifierOptions;
export const samplePickupLocationGridPreviewRows = serverPickupLocationsData.slice(0, 10);
