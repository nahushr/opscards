import {
  addEditPurchaseOrderDataExample,
  addEditPurchaseOrderTestData,
  purchaseOrderFormCards,
  purchaseOrderFormTestData,
} from "@simplishelf/opscards";
import { purchaseOrderSampleCatalog } from "../purchaseOrderCatalog";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { shippingTestAddresses } from "../shippingTestAddresses";
import { shippingPreviewCarrierConfiguration } from "../shippingPreviewConfig";
import { sampleCustomShipmentAllocationLabels } from "./customshipmentallocationcard-data";

export const addEditPurchaseOrderData = {
  cards: purchaseOrderFormCards,
  catalog: purchaseOrderSampleCatalog,
  testData: purchaseOrderFormTestData,
  preview: addEditPurchaseOrderDataExample,
  carrierConfiguration: shippingPreviewCarrierConfiguration,
  addresses: shippingTestAddresses,
  shipmentLabels: sampleFulfillmentShipmentLabels,
  allocationLabels: sampleCustomShipmentAllocationLabels,
  addEditTestData: addEditPurchaseOrderTestData,
};
