import { tableGridLabels } from "../../Tables/data";
import serverOrdersData from "../../../data/serverOrders500.json";
import { purchaseOrderResourceDialogOptions } from "./purchaseordergrid-data";

export const orderGridLabelsConfig = tableGridLabels;
export const orderResourceDialogOptions = purchaseOrderResourceDialogOptions;
export const sampleOrderGridPreviewRows = serverOrdersData.slice(0, 10);
