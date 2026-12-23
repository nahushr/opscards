import type { ProductStockLocationListProps } from "@simplishelf/opscards";
import { fetchPickupLocations } from "../../../mockservices";
import {
  pickupLocationInventoryDialog,
  sampleProductStockLocationLabels,
} from "./pickuplocationinventorydialog-data";

export const sampleStockLocations = fetchPickupLocations({ start: 0, end: 40 })
  .map((location) => location.stockLocationData);

export const productStockLocationListProps: ProductStockLocationListProps = {
  locations: sampleStockLocations,
  labels: sampleProductStockLocationLabels,
  maxHeight: 280,
  showQuantity: true,
  showSummary: true,
  inventoryDialog: pickupLocationInventoryDialog,
  testId: "product-inventory-by-location-example",
  style: { width: "min(100%, 480px)" },
};
