import { tableGridLabels, tableSamples } from "../../Tables/data";
import serverPaymentsData from "../../../data/serverPayments500.json";

export const paymentsGridLabelsConfig = tableGridLabels;
export const samplePaymentsGridPreviewRows = serverPaymentsData.slice(0, 10);
export const samplePaymentsGridFallbackRows = tableSamples.payments;
