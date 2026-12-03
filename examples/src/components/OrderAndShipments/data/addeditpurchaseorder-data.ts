import {
  addEditPurchaseOrderDataExample,
  purchaseOrderFormCards,
  type AddEditProductValues,
} from "@simplishelf/opscards";
import { purchaseOrderFormTestData } from "./purchaseOrderFormTestData";
import { purchaseOrderSampleCatalog } from "../purchaseOrderCatalog";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { shippingTestAddresses } from "../shippingTestAddresses";
import { shippingPreviewCarrierConfiguration } from "../shippingPreviewConfig";
import { sampleCustomShipmentAllocationLabels } from "./customshipmentallocationcard-data";

export const addEditPurchaseOrderTestData: AddEditProductValues = {
  ...purchaseOrderFormTestData,
};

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
