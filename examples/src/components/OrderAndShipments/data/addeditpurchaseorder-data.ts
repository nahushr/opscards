import { createElement } from "react";
import {
  addEditPurchaseOrderDataExample,
  purchaseOrderFormCards,
  type AddEditPurchaseOrderProps,
  type AddEditProductValues,
} from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { purchaseOrderFormTestData } from "./purchaseOrderFormTestData";
import { purchaseOrderSampleCatalog } from "../purchaseOrderCatalog";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { shippingTestAddresses } from "../shippingTestAddresses";
import { shippingPreviewCarrierConfiguration } from "../shippingPreviewConfig";
import { sampleCustomShipmentAllocationLabels } from "./customshipmentallocationcard-data";
import { PurchaseOrderShippingAllocationModal } from "../components/PurchaseOrderShippingAllocationModal";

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

export const addEditPurchaseOrderProps: AddEditPurchaseOrderProps = {
  cards: purchaseOrderFormCards,
  catalog: purchaseOrderSampleCatalog,
  mode: "add",
  testData: purchaseOrderFormTestData,
  dataPreview: addEditPurchaseOrderDataExample,
  itemsIntegration: {
    renderShippingOptimizationModal: (modalProps) =>
      createElement(PurchaseOrderShippingAllocationModal, modalProps),
  },
  testId: "add-edit-purchase-order-example",
  onFieldChange: (name, value) =>
    logToShowcaseConsole(`[AddEditPurchaseOrder] field-change ${name}: ${JSON.stringify(value)}`),
  onSubmit: (values) =>
    logToShowcaseConsole(`[AddEditPurchaseOrder] submit: ${JSON.stringify({ purchaseOrderNumber: values.purchaseOrderNumber, productLines: values.products.length })}`),
};
