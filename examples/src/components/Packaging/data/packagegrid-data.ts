import { tableGridLabels } from "../../Tables/data";
import { pickupLocationInventoryPackageGridOptions } from "../../Tables/pickupLocationInventoryGridOptions";
import serverPackagesData from "../../../data/serverPackages500.json";
export const packageGridLabelsConfig = tableGridLabels;
export const packageGridOptionsConfig = pickupLocationInventoryPackageGridOptions;
export const samplePackageGridPreviewRows = serverPackagesData.slice(0, 10);
